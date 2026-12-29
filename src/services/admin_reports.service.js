/**
 * Cuántas veces un usuario ha activado premium.
 * Requiere la tabla historial_premium.
 */

import { supabase } from "../lib/supabase";
import { parseDbDate, toLocalDay } from "../lib/fechas";
import { getAllRows } from "../lib/getAllRows";

export const getPremiumHistoryCount = async (userId) => {
  const { count, error } = await supabase
    .from("historial_premium")
    .select("*", { count: "exact", head: true })
    .eq("id_usuario", userId);

  return { count: count || 0, error };
};

/**
 * Historial de participación de un usuario en retos mensuales
 * (útil si quieres mostrar el detalle mes a mes, no solo el conteo).
 */
export const getUserChallengeHistory = async (userId) => {
  const { data, error } = await supabase
    .from("usuario_reto")
    .select(
      `
      id,
      completado,
      fecha_completado,
      visitas_completadas,
      reto_mensual (
        nombre,
        fecha_inicio,
        fecha_fin,
        visitas_requeridas
      )
    `,
    )
    .eq("id_usuario", userId)
    .order("fecha_completado", { ascending: false });

  return { data, error };
};

/**
 * Reporte de usuarios premium para el PDF mensual:
 * nombre, teléfono, veces que ha sido premium, veces que cumplió el reto.
 */
export const getPremiumUsersReport = async () => {
  const consultas = await Promise.all([
    getAllRows(() =>
      supabase
        .from("usuario")
        .select("id, nombre, telefono")
        .eq("activo", true),
    ),
    getAllRows(() => supabase.from("historial_premium").select("id_usuario")),
    getAllRows(() => supabase.from("reto_mensual").select("*")),
    getAllRows(() => supabase.from("reto_lugares").select("*")),
    getAllRows(() =>
      supabase
        .from("visita")
        .select("id_usuario,id_lugar,fecha_visita")
        .eq("verificado", true),
    ),
  ]);

  const error = consultas.find((consulta) => consulta.error)?.error;
  if (error) return { data: null, error };

  const [usuarios, historial, retos, retosLugares, visitas] = consultas.map(
    (consulta) => consulta.data,
  );

  const results = usuarios.map((u) => {
    const vecesPremium = historial.filter(
      (h) => h.id_usuario === u.id,
    ).length;

    if (!vecesPremium) return null;

    // Contar retos completados
    let retosCompletados = 0;

    retos.forEach((reto) => {
      const lugaresReto = retosLugares
        .filter((r) => r.id_reto === reto.id)
        .map((r) => r.id_lugar);

      // Se compara por día para incluir completo el último día del reto
      const visitasUsuario = visitas.filter((v) => {
        if (v.id_usuario !== u.id) return false;

        const dia = toLocalDay(parseDbDate(v.fecha_visita));
        return dia >= reto.fecha_inicio && dia <= reto.fecha_fin;
      });

      const lugaresVisitados = [
        ...new Set(
          visitasUsuario
            .filter((v) => lugaresReto.includes(v.id_lugar))
            .map((v) => v.id_lugar),
        ),
      ];

      if (lugaresVisitados.length >= reto.visitas_requeridas) {
        retosCompletados++;
      }
    });

    return {
      nombre: u.nombre,
      telefono: u.telefono,
      vecesPremium,
      vecesRetoCumplido: retosCompletados,
    };
  });

  return { data: results.filter(Boolean), error: null };
};

// Personas distintas que visitaron cada lugar en el mes actual
export const getVisitsByPlaceMonthly = async () => {
  const hoy = new Date();
  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const inicioMesSiguiente = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);

  const { data, error } = await getAllRows(() =>
    supabase
      .from("visita")
      .select("id_lugar, id_usuario, lugar(nombre)")
      .eq("verificado", true)
      .gte("fecha_visita", inicioMes.toISOString())
      .lt("fecha_visita", inicioMesSiguiente.toISOString()),
  );

  if (error) return { data: null, error };

  const grouped = {};
  data.forEach((v) => {
    const key = v.id_lugar;
    if (!grouped[key]) {
      grouped[key] = {
        lugar: v.lugar?.nombre || "Sin nombre",
        usuarios: new Set(),
      };
    }
    grouped[key].usuarios.add(v.id_usuario);
  });

  const result = Object.values(grouped)
    .map((g) => ({ lugar: g.lugar, personas: g.usuarios.size }))
    .sort((a, b) => b.personas - a.personas);

  return { data: result, error: null };
};
