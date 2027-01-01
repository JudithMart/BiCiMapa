//AdminPlace.jsx
import React, { useState } from "react";
import ButtonPink from "../../../shared/components/ButtonPink";
import AdminFormModal from "../AdminFormModal";
import PlaceForm from "../Form/PlaceForm";
import Search from "../Search";
import AdminTable from "../AdminTable";
import { IoMdAddCircleOutline } from "react-icons/io";
import { IoQrCodeOutline } from "react-icons/io5";
import VisitQrModal from "./VisitQrModal";
import { createUniqueSlug } from "../../utils/slug";
import { toSavedQuestion, toVisitForm } from "../../utils/visitQuestion";
import { useExperiencias } from "../../../shared/hooks/useExperiencias";
import { updateLugarExperiencias } from "../../../services/experiencia.service";
import {
  toggleConvenio,
  updatePlace,
  uploadPlaceImage,
  deletePlace,
  createPlace,
  savePlaceQuestion,
  getVisitToken,
} from "../../../services/admin_places.service";
import { askConfirmation, showMessage } from "../../../lib/dialogs";
import { isSecureUrl } from "../../../lib/redSocial";
import { isValidVisitMinutes, parseVisitMinutes } from "../../../lib/visitTime";

// Distancia inicial, en metros, para validar una visita
const RADIO_VISITA = 80;

function AdminPlace({ lugares }) {
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");
  // Lugar del que se está viendo el QR de visita
  const [qrPlace, setQrPlace] = useState(null);
  // Las ligadas a una ruta toman sus lugares de ella: se cambian en Rutas
  const experiencias = useExperiencias().filter(({ ruta }) => !ruta);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    slogan: "",
    imagen: "",
    latitud: "",
    longitud: "",
    es_convenio: false,
    activo: true,
    visible_mapa: false,
    pista: "",
    accion_sello: "",
    id_siguiente_lugar: "",
    experiencias: [],
    radio_visita: RADIO_VISITA,
    minutos_visita: "",
    visita: toVisitForm(null),
    horario: "",
    red_social: "",
  });

  const handleEdit = (place) => {
    setSelectedPlace(place);
    setForm({
      nombre: place.nombre || "",
      descripcion: place.descripcion || "",
      slogan: place.slogan || "",
      imagen: place.imagen || "",
      latitud: place.latitud || "",
      longitud: place.longitud || "",
      es_convenio: place.es_convenio || false,
      activo: place.activo,
      id_tipo: place.id_tipo,
      visible_mapa: place.visible_mapa ?? false,
      pista: place.pista || "",
      accion_sello: place.accion_sello || "",
      id_siguiente_lugar: place.id_siguiente_lugar || "",
      experiencias: experiencias
        .filter(({ lugarIds }) => lugarIds.includes(place.id))
        .map(({ id }) => id),
      radio_visita: place.radio_visita ?? RADIO_VISITA,
      minutos_visita: place.minutos_visita ?? "",
      visita: toVisitForm(place.pregunta_lugar),
      horario: place.horario || "",
      red_social: place.red_social || "",
    });
    setOpenModal(true);
  };

  const handleSavePlace = async (form) => {
    // Las experiencias y la pregunta se guardan aparte, en sus propias tablas
    const { experiencias: experienciaIds, visita, ...values } = form;
    let pregunta;

    try {
      pregunta = toSavedQuestion(visita);
    } catch (error) {
      await showMessage(error.message);
      return;
    }

    values.radio_visita = Number(form.radio_visita);

    if (!(values.radio_visita >= 20 && values.radio_visita <= 1000)) {
      await showMessage(
        "La distancia para validar debe estar entre 20 y 1000 metros.",
      );
      return;
    }

    values.minutos_visita = parseVisitMinutes(form.minutos_visita);

    if (
      values.minutos_visita !== null &&
      !isValidVisitMinutes(values.minutos_visita)
    ) {
      await showMessage(
        "El tiempo de visita debe estar entre 5 y 480 minutos.",
      );
      return;
    }

    values.id_siguiente_lugar = form.id_siguiente_lugar || null;

    values.horario = form.horario?.trim() || null;
    values.red_social = form.red_social?.trim() || null;

    if (values.red_social && !isSecureUrl(values.red_social)) {
      await showMessage("El enlace de la red social debe empezar con https://");
      return;
    }

    // subir imagen
    if (form.imagen) {
      try {
        values.imagen_url = await uploadPlaceImage(form.imagen);
      } catch (error) {
        console.error("Error al subir la imagen:", error);
        await showMessage("No se pudo subir la imagen, intenta de nuevo.");
        return;
      }
    }

    delete values.imagen;

    // El slug no cambia al editar: los enlaces compartidos dependen de él
    if (!selectedPlace?.slug) {
      values.slug = createUniqueSlug(
        values.nombre,
        lugares.map((lugar) => lugar.slug),
      );
    }

    const { data: savedPlace, error } = selectedPlace
      ? await updatePlace(selectedPlace.id, values)
      : await createPlace(values);

    if (error) {
      console.error("Error al guardar lugar:", error);
      await showMessage(
        error?.code === "23505"
          ? "Ya existe un lugar con ese nombre. Prueba con otro nombre."
          : "Error al guardar",
      );
      return;
    }

    const { error: experienciasError } = await updateLugarExperiencias(
      savedPlace.id,
      {
        agregarIds: experienciaIds,
        // Solo las que se mostraron: las inactivas conservan sus lugares
        quitarIds: experiencias
          .map(({ id }) => id)
          .filter((id) => !experienciaIds.includes(id)),
      },
    );

    if (experienciasError) {
      console.error("Error al guardar experiencias:", experienciasError);
      await showMessage(
        "El lugar se guardó, pero no sus experiencias. Edítalo de nuevo.",
      );
    }

    const { error: preguntaError } = await savePlaceQuestion(
      savedPlace.id,
      pregunta,
    );

    if (preguntaError) {
      console.error("Error al guardar la pregunta:", preguntaError);
      await showMessage(
        "El lugar se guardó, pero no su pregunta. Edítalo de nuevo.",
      );
    }

    setOpenModal(false);
    window.location.reload();
  };

  const handleConvenio = async (place) => {
    await toggleConvenio(place.id, place.es_convenio);

    window.location.reload();
  };

  const handleDelete = async (place) => {
    const confirmacion = await askConfirmation(`¿Eliminar a ${place.nombre}?`, {
      confirmLabel: "Eliminar",
    });

    if (!confirmacion) return;

    const { error, softDeleted } = await deletePlace(place.id);

    if (error) {
      console.error(error);
      await showMessage("Error al eliminar el lugar");
      return;
    }

    if (softDeleted) {
      await showMessage(
        "Este lugar tiene visitas registradas, así que se desactivó en lugar de eliminarse.",
      );
    }

    window.location.reload();
  };

  const columns = [
    {
      header: "Lugar",
      accessor: "nombre",
      render: (place) => (
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
            {place.imagen_url ? (
              <img
                src={place.imagen_url}
                alt={place.nombre}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              place.nombre?.charAt(0)
            )}
          </div>

          <div>
            <p className="text-xs text-center font-medium">{place.nombre}</p>
            <p className="text-xs text-center text-gray-500 uppercase">
              {place.tipo?.nombre || "Sin tipo"}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Descripción",
      accessor: "descripcion",
      render: (place) => (
        <p
          className=" max-w-[100px] text-xs truncate line-clamp-2"
          title={place.descripcion}
        >
          {place.descripcion}
        </p>
      ),
    },
    {
      header: "Slogan",
      accessor: "slogan",
      render: (place) => (
        <p className=" max-w-[80px] text-xs truncate" title={place.slogan}>
          {place.slogan}
        </p>
      ),
    },
    {
      header: "Convenio",
      accessor: "es_convenio",
      render: (place) => (
        <button
          onClick={() => handleConvenio(place)}
          className={`
        relative w-12 h-6 rounded-full transition
        ${place.es_convenio ? "bg-green-500" : "bg-gray-300"}
      `}
        >
          <span
            className={`
          absolute top-1 w-4 h-4 bg-white rounded-full transition
          ${place.es_convenio ? "right-1" : "left-1"}
        `}
          />
        </button>
      ),
    },
    {
      header: "QR de visita",
      accessor: "qr",
      render: (place) => (
        <button
          type="button"
          onClick={() => setQrPlace(place)}
          aria-label={`QR de visita de ${place.nombre}`}
          className={`text-3xl ${
            getVisitToken(place) ? "text-primary" : "text-gray-400"
          }`}
        >
          <IoQrCodeOutline />
        </button>
      ),
    },
    {
      header: "Estado",
      accessor: "activo",
      render: (place) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            place.activo
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {place.activo ? "Activo" : "Inactivo"}
        </span>
      ),
    },
  ];
  const filteredPlaces = lugares.filter((place) => {
    const text = search.toLowerCase();

    return Object.values(place).join(" ").toLowerCase().includes(text);
  });

  return (
    <>
      <div className="flex justify-between items-center ">
        <Search
          value={search}
          onChange={setSearch}
          placeholder="Buscar lugar..."
        />
        <div className="-mt-8">
           <ButtonPink
            texto={
              <p className=" flex items-center gap-2">
                <IoMdAddCircleOutline className="w-5 h-5" />
                <span className="md:block hidden">Lugar</span>
              </p>
            }
            px="px-4"
            onClick={() => {
              setSelectedPlace(null);

              setForm({
                nombre: "",
                descripcion: "",
                slogan: "",
                imagen: null,
                imagen_url: "",
                latitud: "",
                longitud: "",
                activo: true,
                es_convenio: false,
                id_tipo: 1,
                visible_mapa: false,
                pista: "",
                accion_sello: "",
                id_siguiente_lugar: "",
                experiencias: [],
                radio_visita: RADIO_VISITA,
                minutos_visita: "",
                visita: toVisitForm(null),
                horario: "",
                red_social: "",
              });

              setOpenModal(true);
            }}
          />
        </div>
      </div>
      <div className="pt-10 ">
        <AdminTable
          columns={columns}
          data={filteredPlaces}
          onEdit={handleEdit}
          onDeactivate={(place) => handleDelete(place)}
          onPremiumToggle={(place) => handleConvenio(place)}
        />
      </div>
      {qrPlace && (
        <VisitQrModal place={qrPlace} onClose={() => setQrPlace(null)} />
      )}
      <AdminFormModal
        open={openModal}
        user={selectedPlace}
        onClose={() => setOpenModal(false)}
        onSave={handleSavePlace}
      >
        {" "}
        <PlaceForm
          form={form}
          setForm={setForm}
          experiencias={experiencias}
          lugares={lugares.filter(({ id }) => id !== selectedPlace?.id)}
          onSave={handleSavePlace}
        />
      </AdminFormModal>
    </>
  );
}

export default AdminPlace;
