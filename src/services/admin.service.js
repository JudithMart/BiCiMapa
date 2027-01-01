// src/services/admin.service.js
import { supabase } from "../lib/supabase";
import { parseDbDate } from "../lib/fechas";
import { getAllRows } from "../lib/getAllRows";
import { getRetoActivo, getVisitasDelReto } from "./reto.service";

//DATOS PARA DASHBOARD ADMIN
export const getDashboardStats = async () => {
  const [usuarios, premium, lugares, promociones, visitas] = await Promise.all([
    supabase.from("usuario").select("*", { count: "exact", head: true }),
 
    supabase
      .from("usuario")
      .select("*", { count: "exact", head: true })
      .eq("es_premium", true),
 
    supabase.from("lugar").select("*", { count: "exact", head: true }),
 
    supabase
      .from("promocion")
      .select("*", { count: "exact", head: true })
      .eq("activa", true),
 
    // FIX #8: antes contaba TODAS las visitas (incluso no verificadas),
    // mientras que getVisitsByPlace solo cuenta verificado=true. Ahora
    // ambos usan el mismo criterio.
    supabase
      .from("visita")
      .select("*", { count: "exact", head: true })
      .eq("verificado", true),
  ]);
 
  // FIX #6: si alguna de las 5 queries falló, avisamos en consola en vez
  // de mostrar silenciosamente un 0 que parece dato real.
  [usuarios, premium, lugares, promociones, visitas].forEach((r, i) => {
    if (r.error) {
      console.error(`getDashboardStats: error en query #${i}`, r.error);
    }
  });
 
  return {
    totalUsuarios: usuarios.count || 0,
    premiumUsuarios: premium.count || 0,
    totalLugares: lugares.count || 0,
    promocionesActivas: promociones.count || 0,
    totalVisitas: visitas.count || 0,
  };
};

export const getChallengeProgress = async () => {

  const { data: reto, error: retoError } = await getRetoActivo();
 
  if (retoError) {
    console.error("Error obteniendo reto activo:", retoError);
    return { data: [], error: retoError };
  }

 const { data: usuarios } = await supabase
    .from("usuario")
    .select("id,nombre,telefono")
    .eq("es_premium", true)
    .eq("rol", "user");

  // Si no hay reto, devolver solo la lista de usuarios
  if (!reto) {
    return {
      data: usuarios.map((usuario) => ({
        usuario,
        reto_mensual: {
          visitas_requeridas: 0,
          nombre: "Sin reto activo",
        },
        visitas_completadas: 0,
        completado: false,
      })),
    };
  }
 
  const { data: lugares } = await supabase
    .from("reto_lugares")
    .select("id_lugar")
    .eq("id_reto", reto.id);
 

 
  const { data: visitas, error: visitasError } = await getAllRows(() =>
    supabase
      .from("visita")
      .select("id_usuario,id_lugar,fecha_visita")
      .eq("verificado", true),
  );

  if (visitasError) {
    console.error("Error obteniendo visitas:", visitasError);
    return { data: [], error: visitasError };
  }
 
  const lugaresReto = lugares.map((l) => l.id_lugar);
  const visitasReto = getVisitasDelReto(visitas, reto);
 
  const resultado = usuarios.map((usuario) => {
    const visitasUsuario = visitasReto.filter(
      (v) => v.id_usuario === usuario.id,
    );

    const lugaresVisitados = [
      ...new Set(
        visitasUsuario
          .filter((v) => lugaresReto.includes(v.id_lugar))
          .map((v) => v.id_lugar),
      ),
    ];
 
    return {
      usuario,
 
      reto_mensual: reto,
 
      visitas_completadas: lugaresVisitados.length,
 
      completado: lugaresVisitados.length >= reto.visitas_requeridas,
    };
  });
 
  return { data: resultado, error: null };
};

export const getVisitsByPlace = async () => {
  const { data: lugares } = await supabase
    .from("lugar")
    .select("id,nombre,es_convenio")
    .eq("activo", true);

  const { data: visitas, error: visitasError } = await getAllRows(() =>
    supabase.from("visita").select("id_lugar").eq("verificado", true),
  );

  if (visitasError) {
    console.error("Error obteniendo visitas:", visitasError);
    return { data: [], error: visitasError };
  }

  // Los lugares sin convenio aparecen cuando ya tienen visitas
  const resultado = lugares
    .map((lugar) => ({
      ...lugar,
      visitas: visitas.filter((v) => v.id_lugar === lugar.id).length,
    }))
    .filter((lugar) => lugar.es_convenio || lugar.visitas > 0);

  resultado.sort((a, b) => b.visitas - a.visitas);

  return { data: resultado };
};


// visita a cada lugar.
export const getPlacesVisitedByUser = async (userId) => {
  const { data: visitas, error: visitasError } = await supabase
    .from("visita")
    .select("id_lugar,fecha_visita,metodo,distancia_metros,id_promocion")
    .eq("id_usuario", userId)
    .eq("verificado", true)
    .order("fecha_visita", { ascending: false });
 
  if (visitasError) {
    console.error("Error obteniendo visitas:", visitasError);
    return { data: null, error: visitasError };
  }
 
  if (!visitas || visitas.length === 0) {
    return { data: [], error: null };
  }
 
  const { data: lugares, error: lugaresError } = await supabase
    .from("lugar")
    .select("id,nombre,descripcion,imagen_url")
    .in(
      "id",
      visitas.map((v) => v.id_lugar),
    );
 
  if (lugaresError) {
    console.error("Error obteniendo lugares:", lugaresError);
    return { data: null, error: lugaresError };
  }
 
  const ahora = new Date();
  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  const finMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 1);
 
  const resultado = lugares.map((lugar) => {
    const visitasLugar = visitas.filter((v) => v.id_lugar === lugar.id);
 
    const visitasMes = visitasLugar.filter((v) => {
      const fecha = parseDbDate(v.fecha_visita);
      return fecha >= inicioMes && fecha < finMes;
    });
 
    return {
      ...lugar,
      visitas_totales: visitasLugar.length,
      visitas_mes: visitasMes.length,
      // Vienen ordenadas: la primera es la más reciente
      ultima_visita: parseDbDate(visitasLugar[0].fecha_visita),
      ultimo_metodo: visitasLugar[0].metodo,
      ultima_con_promocion: !!visitasLugar[0].id_promocion,
      ultima_distancia: visitasLugar[0].distancia_metros,
    };
  });
 
  resultado.sort((a, b) => b.visitas_totales - a.visitas_totales);
 
  return { data: resultado, error: null };
};
 
 