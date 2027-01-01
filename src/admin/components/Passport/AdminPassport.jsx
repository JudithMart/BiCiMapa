// src/admin/components/Passport/AdminPassport.jsx
import React, { useState } from "react";
import { IoMdAddCircleOutline } from "react-icons/io";
import ButtonPink from "../../../shared/components/ButtonPink";
import AdminFormModal from "../AdminFormModal";
import AdminTable from "../AdminTable";
import PassportForm from "../Form/PassportForm";
import Search from "../Search";
import { askConfirmation, showMessage } from "../../../lib/dialogs";
import { matchesSearch } from "../../../lib/texto";
import {
  deletePassport,
  savePassport,
  togglePassport,
} from "../../../services/admin_passport.service";
import { uploadPlaceImage } from "../../../services/admin_places.service";
import {
  createPassportForm,
  getPassportError,
  toPassportForm,
  toPassportValues,
} from "../../utils/passportForm";

// La base lo devuelve al eliminar algo que otros registros necesitan
const FOREIGN_KEY_ERROR = "23503";

// Administración de los pasaportes, sus colecciones, logros y recompensas
function AdminPassport({ pasaportes, experiencias, lugares }) {
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleCreate = () => {
    setForm(createPassportForm(pasaportes.length + 1));
    setOpenModal(true);
  };

  const handleEdit = (pasaporte) => {
    setForm(toPassportForm(pasaporte));
    setOpenModal(true);
  };

  const handleSave = async () => {
    const problema = getPassportError(form);

    if (problema) {
      await showMessage(problema);
      return;
    }

    setIsSaving(true);

    let imagenUrl = form.imagen_url;

    if (form.imagen) {
      try {
        imagenUrl = await uploadPlaceImage(form.imagen);
      } catch (error) {
        console.error("Error al subir la imagen:", error);
        setIsSaving(false);
        await showMessage("No se pudo subir la imagen, intenta de nuevo.");
        return;
      }
    }

    const { error } = await savePassport(toPassportValues(form, imagenUrl));

    setIsSaving(false);

    if (error) {
      console.error(error);
      await showMessage("Error al guardar");
      return;
    }

    setOpenModal(false);
    window.location.reload();
  };

  const handleDelete = async (pasaporte) => {
    const confirmacion = await askConfirmation(
      `¿Eliminar ${pasaporte.nombre}?`,
      { confirmLabel: "Eliminar" },
    );

    if (!confirmacion) return;

    const { error } = await deletePassport(pasaporte.id);

    if (error) {
      console.error(error);
      await showMessage(
        error.code === FOREIGN_KEY_ERROR
          ? "Ya hay personas con sellos en este pasaporte. Desactívalo para que no pierdan su avance."
          : "Error al eliminar el pasaporte",
      );
      return;
    }

    window.location.reload();
  };

  const handleToggleActivo = async (pasaporte) => {
    const { error } = await togglePassport(pasaporte.id, !pasaporte.activo);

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
      header: "Pasaporte",
      accessor: "nombre",
      render: (pasaporte) => (
        <p className="text-xs font-medium">{pasaporte.nombre}</p>
      ),
    },
    {
      header: "Vigencia",
      accessor: "fecha_inicio",
      render: ({ fecha_inicio, fecha_fin }) => (
        <span className="text-xs">
          {fecha_inicio} {fecha_fin ? `a ${fecha_fin}` : "en adelante"}
        </span>
      ),
    },
    {
      header: "Colecciones",
      accessor: "coleccion",
      render: ({ coleccion }) => (
        <div className="flex flex-col gap-1">
          {coleccion.map(({ id, nombre, coleccion_lugar }) => (
            <span key={id} className="text-xs">
              {nombre} ({coleccion_lugar.length})
            </span>
          ))}
        </div>
      ),
    },
    {
      header: "Logros",
      accessor: "logro",
      render: ({ logro }) => <span className="text-xs">{logro.length}</span>,
    },
    {
      header: "Sellos dados",
      accessor: "usuario_sello",
      render: ({ usuario_sello }) => (
        <span className="text-xs">{usuario_sello[0]?.count ?? 0}</span>
      ),
    },
    {
      header: "Estado",
      accessor: "activo",
      render: (pasaporte) => (
        <button
          onClick={() => handleToggleActivo(pasaporte)}
          aria-label={`${pasaporte.activo ? "Desactivar" : "Activar"} ${pasaporte.nombre}`}
          className={`relative w-12 h-6 rounded-full transition ${
            pasaporte.activo ? "bg-green-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${
              pasaporte.activo ? "right-1" : "left-1"
            }`}
          />
        </button>
      ),
    },
  ];

  const filteredPassports = pasaportes.filter(({ nombre }) =>
    matchesSearch(nombre, search),
  );

  return (
    <>
      <div className="flex justify-between items-center">
        <Search
          value={search}
          onChange={setSearch}
          placeholder="Buscar pasaporte..."
        />

        <div className="-mt-8">
          <ButtonPink
            texto={
              <p className="flex items-center gap-2">
                <IoMdAddCircleOutline className="w-5 h-5" />
                <span className="md:block hidden">Pasaporte</span>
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
          data={filteredPassports}
          onEdit={handleEdit}
          onDeactivate={handleDelete}
        />
      </div>

      <AdminFormModal open={openModal} onClose={() => setOpenModal(false)}>
        <PassportForm
          form={form}
          setForm={setForm}
          experiencias={experiencias}
          lugares={lugares}
          isSaving={isSaving}
          onSave={handleSave}
        />
      </AdminFormModal>
    </>
  );
}

export default AdminPassport;
