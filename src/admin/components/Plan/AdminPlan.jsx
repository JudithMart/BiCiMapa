// src/admin/components/Plan/AdminPlan.jsx
import React, { useState } from "react";
import { IoMdAddCircleOutline } from "react-icons/io";
import ButtonPink from "../../../shared/components/ButtonPink";
import AdminFormModal from "../AdminFormModal";
import Search from "../Search";
import AdminTable from "../AdminTable";
import PlanForm from "../Form/PlanForm";
import TypeVisitTimes from "./TypeVisitTimes";
import { planTypes } from "../../../config/planTypes";
import { formatMinutes } from "../../../lib/tiempo";
import { isValidVisitMinutes, parseVisitMinutes } from "../../../lib/visitTime";
import {
  createPlan,
  deletePlan,
  updatePlan,
} from "../../../services/admin_plan.service";
import { updatePlace } from "../../../services/admin_places.service";
import { askConfirmation, showMessage } from "../../../lib/dialogs";

const EMPTY_FORM = {
  nombre: "",
  descripcion: "",
  tipo: "guiado",
  tiempos: [60, 120, 240],
  orden: "",
  activo: true,
  lugares: [],
  // Cambios al tiempo de visita, por id de lugar
  minutosVisita: {},
};

// Administración de los planes y de los lugares que participan en cada uno
function AdminPlan({ planes, lugares, tipos }) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const handleCreate = () => {
    setSelectedPlan(null);
    setForm({ ...EMPTY_FORM, orden: planes.length + 1 });
    setOpenModal(true);
  };

  const handleEdit = (plan) => {
    setSelectedPlan(plan);
    setForm({
      nombre: plan.nombre,
      descripcion: plan.descripcion || "",
      tipo: plan.tipo,
      tiempos: plan.tiempos,
      orden: plan.orden,
      activo: plan.activo,
      lugares: plan.plan_lugar.map((item) => item.id_lugar),
      minutosVisita: {},
    });
    setOpenModal(true);
  };

  const handleSavePlan = async (form) => {
    const nombre = form.nombre.trim();

    if (!nombre) {
      await showMessage("Escribe el nombre del plan");
      return;
    }

    if (form.tipo !== "sorpresa" && form.tiempos.length === 0) {
      await showMessage("Elige al menos un tiempo");
      return;
    }

    // Solo los tiempos de visita que cambiaron, de lugares elegidos
    const visitChanges = lugares
      .filter(({ id }) => form.lugares.includes(id) && id in form.minutosVisita)
      .map(({ id, minutos_visita }) => ({
        id,
        anterior: minutos_visita,
        minutos: parseVisitMinutes(form.minutosVisita[id]),
      }))
      .filter(({ anterior, minutos }) => anterior !== minutos);

    if (
      visitChanges.some(
        ({ minutos }) => minutos !== null && !isValidVisitMinutes(minutos),
      )
    ) {
      await showMessage(
        "El tiempo de visita de cada lugar debe estar entre 5 y 480 minutos.",
      );
      return;
    }

    const values = {
      nombre,
      descripcion: form.descripcion.trim(),
      tipo: form.tipo,
      tiempos: [...form.tiempos].sort((a, b) => a - b),
      orden: Number(form.orden),
      activo: form.activo,
    };

    const { error } = selectedPlan
      ? await updatePlan(selectedPlan.id, values, form.lugares)
      : await createPlan(values, form.lugares);

    if (error) {
      console.error(error);
      await showMessage("Error al guardar");
      return;
    }

    const visitResults = await Promise.all(
      visitChanges.map(({ id, minutos }) =>
        updatePlace(id, { minutos_visita: minutos }),
      ),
    );

    if (visitResults.some(({ error }) => error)) {
      await showMessage(
        "El plan se guardó, pero no todos los tiempos de visita. Edítalo de nuevo.",
      );
    }

    setOpenModal(false);
    window.location.reload();
  };

  const handleDelete = async (plan) => {
    const confirmacion = await askConfirmation(`¿Eliminar ${plan.nombre}?`, {
      confirmLabel: "Eliminar",
    });

    if (!confirmacion) return;

    const { error } = await deletePlan(plan.id);

    if (error) {
      console.error(error);
      await showMessage("Error al eliminar el plan");
      return;
    }

    window.location.reload();
  };

  const handleToggleActivo = async (plan) => {
    const { error } = await updatePlan(plan.id, { activo: !plan.activo });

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
      header: "Plan",
      accessor: "nombre",
      render: (plan) => (
        <div>
          <p className="text-xs font-medium">{plan.nombre}</p>
          <p className="text-xs text-gray-500">{planTypes[plan.tipo].label}</p>
        </div>
      ),
    },
    {
      header: "Tiempos",
      accessor: "tiempos",
      render: (plan) => (
        <span className="text-xs">
          {plan.tipo === "sorpresa"
            ? "No aplica"
            : plan.tiempos.map(formatMinutes).join(", ")}
        </span>
      ),
    },
    {
      header: "Lugares",
      accessor: "lugares",
      render: (plan) => (
        <span
          className="text-xs"
          title={plan.plan_lugar.map((item) => item.lugar.nombre).join(", ")}
        >
          {plan.plan_lugar.length === 0
            ? "Sin lugares: no se muestra"
            : `${plan.plan_lugar.length} de ${lugares.length}`}
        </span>
      ),
    },
    {
      header: "Estado",
      accessor: "activo",
      render: (plan) => (
        <button
          onClick={() => handleToggleActivo(plan)}
          aria-label={`${plan.activo ? "Desactivar" : "Activar"} ${plan.nombre}`}
          className={`relative w-12 h-6 rounded-full transition ${
            plan.activo ? "bg-green-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${
              plan.activo ? "right-1" : "left-1"
            }`}
          />
        </button>
      ),
    },
  ];

  const filteredPlans = planes.filter(({ nombre }) =>
    nombre.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="flex justify-between items-center">
        <Search
          value={search}
          onChange={setSearch}
          placeholder="Buscar plan..."
        />

        <div className="-mt-8">
          <ButtonPink
            texto={
              <p className="flex items-center gap-2">
                <IoMdAddCircleOutline className="w-5 h-5" />
                <span className="md:block hidden">Plan</span>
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
          data={filteredPlans}
          onEdit={handleEdit}
          onDeactivate={handleDelete}
        />
      </div>

      <TypeVisitTimes tipos={tipos} />

      <AdminFormModal open={openModal} onClose={() => setOpenModal(false)}>
        <PlanForm
          form={form}
          setForm={setForm}
          lugares={lugares}
          onSave={handleSavePlan}
        />
      </AdminFormModal>
    </>
  );
}

export default AdminPlan;
