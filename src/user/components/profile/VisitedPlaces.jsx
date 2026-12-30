// src/user/components/profile/VisitedPlaces.jsx
import BoxPlace from "../BoxPlace";

// Todos los lugares que ha visitado el usuario, del más reciente al más antiguo
function VisitedPlaces({ lugares, onExplore }) {
  if (lugares.length === 0) {
    return (
      <div className="mt-6 text-center text-sm text-gray-500">
        <p>Aún no tienes visitas registradas.</p>
        <button
          type="button"
          onClick={onExplore}
          className="min-h-11 font-medium text-primary"
        >
          Explorar el mapa
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 mt-5">
      {lugares.map((lugar) => (
        <BoxPlace
          key={lugar.id}
          nombre_lugar={lugar.nombre}
          imagen_lugar={lugar.imagen_url}
          fecha_visita={lugar.ultimaVisita}
          total_visitas={lugar.total}
        />
      ))}
    </div>
  );
}

export default VisitedPlaces;
