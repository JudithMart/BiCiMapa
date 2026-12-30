// src/user/components/map/hooks/usePlaceMarkers.jsx
import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import { createRoot } from "react-dom/client";
import PlaceMarker from "../PlaceMarker";
import ClusterMarker from "../ClusterMarker";
import { placeTypes } from "../../../../config/placeTypes";
import { getSheetOffset } from "../utils/sheetOffset";

const TIPO_SIN_TIPO = 8;
const COLOR_SIN_TIPO = "#B57A86";
// Agranda el marcador del lugar abierto o del destino, ver App.css
const CLASE_SELECCIONADO = "lugar-seleccionado";
const RADIO_GRUPO_PIXELES = 45;
// A partir del siguiente nivel de zoom todos los lugares se ven por separado
const ZOOM_MAXIMO_GRUPOS = 16;

// Cada tipo tiene su propia fuente para que los grupos no mezclen tipos
const SOURCE_IDS = Object.keys(placeTypes).map((tipo) => `lugares-${tipo}`);

const getSourceId = (place) =>
  `lugares-${placeTypes[place.id_tipo] ? place.id_tipo : TIPO_SIN_TIPO}`;

// Convierte los lugares al formato que Mapbox necesita para agruparlos
const createPlacesGeoJson = (places) => ({
  type: "FeatureCollection",
  features: places.map((place) => ({
    type: "Feature",
    properties: {
      placeId: place.id,
      nombre: place.nombre,
      // null en los demás, para que el grupo prefiera el nombre de un convenio
      nombreConvenio: place.es_convenio ? place.nombre : null,
      color: place.tipo?.color_hex || COLOR_SIN_TIPO,
    },
    geometry: {
      type: "Point",
      coordinates: [place.longitud, place.latitud],
    },
  })),
});

// El grupo conserva el primer valor que encuentra entre sus lugares
const keepFirst = (propiedad) => [
  ["coalesce", ["accumulated"], ["get", propiedad]],
  ["get", propiedad],
];

// Agrega la fuente que agrupa los lugares cercanos de un tipo.
// La capa es invisible: solo sirve para que Mapbox calcule los grupos
const addPlacesSource = (map, sourceId) => {
  if (map.getSource(sourceId)) return;

  map.addSource(sourceId, {
    type: "geojson",
    data: createPlacesGeoJson([]),
    cluster: true,
    clusterRadius: RADIO_GRUPO_PIXELES,
    clusterMaxZoom: ZOOM_MAXIMO_GRUPOS,
    clusterProperties: {
      nombre: keepFirst("nombre"),
      nombreConvenio: keepFirst("nombreConvenio"),
      color: keepFirst("color"),
    },
  });

  map.addLayer({
    id: sourceId,
    type: "circle",
    source: sourceId,
    paint: { "circle-opacity": 0, "circle-radius": 1 },
  });
};

// Acerca el mapa hasta que el grupo se separa y avisa qué lugares tiene
const openCluster = (map, sourceId, { properties, geometry }, onOpen) => {
  const { cluster_id, point_count } = properties;
  const source = map.getSource(sourceId);

  source.getClusterExpansionZoom(cluster_id, (error, zoom) => {
    if (error) return;

    map.easeTo({
      center: geometry.coordinates,
      zoom,
      offset: getSheetOffset(),
    });
  });

  source.getClusterLeaves(cluster_id, point_count, 0, (error, features) => {
    if (error) return;

    onOpen(features.map((feature) => feature.properties.placeId));
  });
};

// Dibuja un componente de React como marcador del mapa
const createMarker = (map, coordinates, contenido) => {
  const el = document.createElement("div");
  const root = createRoot(el);

  root.render(contenido);

  const marker = new mapboxgl.Marker(el).setLngLat(coordinates).addTo(map);

  return { marker, root };
};

// OJO: root.unmount() no se puede llamar de forma síncrona, porque puede caer
// en medio de un render de la app principal. Se difiere al siguiente tick.
const removeMarker = ({ marker, root }) => {
  marker.remove();
  setTimeout(() => root.unmount(), 0);
};

// Muestra los lugares en el mapa y agrupa los del mismo tipo que están juntos.
// fixedPlaceId: lugar que siempre se ve por separado (el destino de una ruta)
// highlightedPlaceId: lugar abierto o destino, que se ve más grande y al frente
export const usePlaceMarkers = ({
  mapRef,
  mapReady,
  places,
  fixedPlaceId,
  highlightedPlaceId,
  getIcon,
  onSelectPlace,
  onSelectCluster,
}) => {
  // Marcadores que se ven ahora, guardados por clave
  const visibleMarkersRef = useRef(new Map());
  const highlightedPlaceIdRef = useRef(null);
  const getIconRef = useRef(getIcon);

  useEffect(() => {
    getIconRef.current = getIcon;
  }, [getIcon]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !mapReady) return;

    const placesById = new Map(places.map((place) => [place.id, place]));
    const fixedPlace = placesById.get(fixedPlaceId);
    const visibleMarkers = new Map();
    visibleMarkersRef.current = visibleMarkers;

    const showPlace = (place) => {
      const item = createMarker(
        map,
        [place.longitud, place.latitud],
        <PlaceMarker
          place={place}
          icon={getIconRef.current(place.id_tipo)}
          onClick={() => {
            map.easeTo({
              center: [place.longitud, place.latitud],
              offset: getSheetOffset(),
            });
            onSelectPlace(place);
          }}
        />,
      );

      item.marker
        .getElement()
        .classList.toggle(
          CLASE_SELECCIONADO,
          place.id === highlightedPlaceIdRef.current,
        );
      visibleMarkers.set(place.id, item);
    };

    const showCluster = (key, sourceId, feature) => {
      const { properties, geometry } = feature;

      visibleMarkers.set(
        key,
        createMarker(
          map,
          geometry.coordinates,
          <ClusterMarker
            total={properties.point_count}
            nombre={properties.nombreConvenio || properties.nombre}
            color={properties.color}
            onClick={() =>
              openCluster(map, sourceId, feature, (placeIds) =>
                onSelectCluster(placeIds.map((id) => placesById.get(id))),
              )
            }
          />,
        ),
      );
    };

    // Crea los marcadores nuevos y quita los que ya no corresponden al zoom
    const updateMarkers = () => {
      if (!SOURCE_IDS.every((id) => map.isSourceLoaded(id))) return;

      const currentKeys = new Set(fixedPlace ? [fixedPlace.id] : []);

      SOURCE_IDS.forEach((sourceId) => {
        map.querySourceFeatures(sourceId).forEach((feature) => {
          const { cluster, cluster_id, placeId } = feature.properties;
          const key = cluster ? `${sourceId}-${cluster_id}` : placeId;

          currentKeys.add(key);

          if (visibleMarkers.has(key)) return;

          if (cluster) {
            showCluster(key, sourceId, feature);
          } else if (placesById.has(placeId)) {
            showPlace(placesById.get(placeId));
          }
        });
      });

      visibleMarkers.forEach((item, key) => {
        if (currentKeys.has(key)) return;

        removeMarker(item);
        visibleMarkers.delete(key);
      });
    };

    SOURCE_IDS.forEach((sourceId) => {
      const lugaresDelTipo = places.filter(
        (place) => place !== fixedPlace && getSourceId(place) === sourceId,
      );

      addPlacesSource(map, sourceId);
      map.getSource(sourceId).setData(createPlacesGeoJson(lugaresDelTipo));
    });

    if (fixedPlace) showPlace(fixedPlace);

    map.on("render", updateMarkers);

    return () => {
      map.off("render", updateMarkers);
      visibleMarkers.forEach(removeMarker);
    };
  }, [
    mapRef,
    mapReady,
    places,
    fixedPlaceId,
    onSelectPlace,
    onSelectCluster,
  ]);

  // Resalta el lugar abierto o el destino
  useEffect(() => {
    highlightedPlaceIdRef.current = highlightedPlaceId;

    visibleMarkersRef.current.forEach(({ marker }, key) => {
      marker
        .getElement()
        .classList.toggle(CLASE_SELECCIONADO, key === highlightedPlaceId);
    });
  }, [highlightedPlaceId]);
};
