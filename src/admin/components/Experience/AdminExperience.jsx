// src/admin/components/Experience/AdminExperience.jsx
import React, { useState } from "react";
import { IoMdAddCircleOutline } from "react-icons/io";
import ButtonPink from "../../../shared/components/ButtonPink";
import AdminFormModal from "../AdminFormModal";
import Search from "../Search";
import AdminTable from "../AdminTable";
import ExperienceForm from "../Form/ExperienceForm";
import { createUniqueSlug } from "../../utils/slug";
import {
  createExperience,
  deleteExperience,
  updateExperience,
} from "../../../services/admin_experience.service";
import { askConfirmation, showMessage } from "../../../lib/dialogs";

const EMPTY_FORM = {
  nombre: "",
  nombre_corto: "",
  orden: "",
  es_premium: false,
  activa: true,
  lugares: [],
};

// Administración de las experiencias y de los lugares que incluye cada una
function AdminExperience({ experiencias, lugares }) {
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const handleCreate = () => {
    setSelectedExperience(null);
    setForm({ ...EMPTY_FORM, orden: experiencias.length + 1 });
    setOpenModal(true);
  };

  const handleEdit = (experiencia) => {
    setSelectedExperience(experiencia);
    setForm({
      nombre: experiencia.nombre,
      nombre_corto: experiencia.nombre_corto,
      orden: experiencia.orden,
      es_premium: experiencia.es_premium,
      activa: experiencia.activa,
      lugares: experiencia.lugar_experiencia.map((item) => item.id_lugar),
    });
    setOpenModal(true);
  };

  const handleSaveExperience = async (form) => {
    const nombre = form.nombre.trim();

    if (!nombre) {
      await showMessage("Escribe el nombre de la experiencia");
      return;
    }

    const values = {
      nombre,
      nombre_corto: form.nombre_corto.trim() || nombre,
      orden: Number(form.orden),
      es_premium: form.es_premium,
      activa: form.activa,
    };

    // El slug no cambia al editar: el ícono de la experiencia depende de él
    if (!selectedExperience) {
      values.slug = createUniqueSlug(
        nombre,
        experiencias.map(({ slug }) => slug),
      );
    }

    // Los lugares de una experiencia ligada a una ruta se cambian en Rutas
    const { error } = selectedExperience
      ? await updateExperience(
          selectedExperience.id,
          values,
          selectedExperience.ruta ? undefined : form.lugares,
        )
      : await createExperience(values, form.lugares);

    if (error) {
      console.error(error);
      await showMessage("Error al guardar");
      return;
    }

    setOpenModal(false);
    window.location.reload();
  };

  const handleDelete = async (experiencia) => {
    const confirmacion = await askConfirmation(
      `¿Eliminar ${experiencia.nombre}?`,
      { confirmLabel: "Eliminar" },
    );

    if (!confirmacion) return;

    const { error } = await deleteExperience(experiencia.id);

    if (error) {
      console.error(error);
      await showMessage("Error al eliminar la experiencia");
      return;
    }

    window.location.reload();
  };

  const handleToggleActiva = async (experiencia) => {
    const { error } = await updateExperience(experiencia.id, {
      activa: !experiencia.activa,
    });

    if (error) {
      console.error(error);
      await showMessage("Error al actualizar estado");
      return;
    }

    window.location.reload();
  };

  const columns = [
    { header: "Orden", accessor: "orden" },
    {
      header: "Experiencia",
      accessor: "nombre",
      render: (experiencia) => (
        <div>
          <p className="text-xs font-medium">{experiencia.nombre}</p>
          {(experiencia.ruta
            ? experiencia.ruta.solo_premium
            : experiencia.es_premium) && (
            <p className="text-xs text-gray-500">Premium</p>
          )}
          {experiencia.ruta && (
            <p className="text-xs text-gray-500">
              Ruta: {experiencia.ruta.nombre}
            </p>
          )}
        </div>
      ),
    },
    { header: "Nombre en el filtro", accessor: "nombre_corto" },
    {
      header: "Lugares",
      accessor: "lugares",
      render: (experiencia) => (
        <div className="flex flex-col gap-1">
          {experiencia.lugar_experiencia.map((item) => (
            <span key={item.id_lugar} className="text-xs">
              {item.lugar.nombre}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: "Estado",
      accessor: "activa",
      render: (experiencia) => (
        <button
          onClick={() => handleToggleActiva(experiencia)}
          aria-label={`${experiencia.activa ? "Desactivar" : "Activar"} ${experiencia.nombre}`}
          className={`relative w-12 h-6 rounded-full transition ${
            experiencia.activa ? "bg-green-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${
              experiencia.activa ? "right-1" : "left-1"
            }`}
          />
        </button>
      ),
    },
  ];

  const filteredExperiences = experiencias.filter(({ nombre }) =>
    nombre.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="flex justify-between items-center">
        <Search
          value={search}
          onChange={setSearch}
          placeholder="Buscar experiencia..."
        />

        <div className="-mt-8">
          <ButtonPink
            texto={
              <p className="flex items-center gap-2">
                <IoMdAddCircleOutline className="w-5 h-5" />
                <span className="md:block hidden">Experiencia</span>
              </p>
            }
            px="px-4"
            onClick={handleCreate}
          />
        </div>
      </div>

      <div className="pt-10">
        <AdminTable
          columns={columns}
          data={filteredExperiences}
          onEdit={handleEdit}
          onDeactivate={handleDelete}
        />
      </div>

      <AdminFormModal open={openModal} onClose={() => setOpenModal(false)}>
        <ExperienceForm
          form={form}
          setForm={setForm}
          lugares={lugares}
          ruta={selectedExperience?.ruta}
          onSave={handleSaveExperience}
        />
      </AdminFormModal>
    </>
  );
}

export default AdminExperience;
