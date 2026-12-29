//AdminPlace.jsx
import React, { useState } from "react";
import ButtonPink from "../../../shared/components/ButtonPink";
import AdminFormModal from "../AdminFormModal";
import PlaceForm from "../Form/PlaceForm";
import Search from "../Search";
import AdminTable from "../AdminTable";
import { IoMdAddCircleOutline } from "react-icons/io";
import { createUniqueSlug } from "../../utils/slug";
import {
  toggleConvenio,
  updatePlace,
  uploadPlaceImage,
  deletePlace,
  createPlace,
} from "../../../services/admin_places.service";

function AdminPlace({ lugares }) {
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");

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
    });
    setOpenModal(true);
  };

  const handleSavePlace = async (form) => {
    let values = { ...form };

    // subir imagen
    if (form.imagen) {
      try {
        values.imagen_url = await uploadPlaceImage(form.imagen);
      } catch (error) {
        console.error("Error al subir la imagen:", error);
        alert("No se pudo subir la imagen, intenta de nuevo.");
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

    let error;

    if (selectedPlace) {
      ({ error } = await updatePlace(selectedPlace.id, values));
    } else {
      ({ error } = await createPlace(values));
    }

    if (error) {
      console.error("Error al guardar lugar:", error);
      alert(
        error?.code === "23505"
          ? "Ya existe un lugar con ese nombre. Prueba con otro nombre."
          : "Error al guardar",
      );
      return;
    }

    setOpenModal(false);
    window.location.reload();
  };

  const handleConvenio = async (place) => {
    await toggleConvenio(place.id, place.es_convenio);

    window.location.reload();
  };

  const handleDelete = async (place) => {
    const confirmacion = window.confirm(`¿Eliminar a ${place.nombre}?`);

    if (!confirmacion) return;

    const { error, softDeleted } = await deletePlace(place.id);

    if (error) {
      console.error(error);
      alert("Error al eliminar el lugar");
      return;
    }

    if (softDeleted) {
      alert(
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
      <AdminFormModal
        open={openModal}
        user={selectedPlace}
        onClose={() => setOpenModal(false)}
        onSave={handleSavePlace}
      >
        {" "}
        <PlaceForm form={form} setForm={setForm} onSave={handleSavePlace} />
      </AdminFormModal>
    </>
  );
}

export default AdminPlace;
