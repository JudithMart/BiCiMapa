// src/services/admin_places.service.js
import { supabase } from "../lib/supabase";

// CRUD LUGARES
export const getAllPlaces = async () => {
  const { data, error } = await supabase
    .from("lugar")
    .select("*, tipo(*), promocion(*), pregunta_lugar(*), token_lugar(*)")
    .order("created_at", { ascending: false });

  return { data, error };
};

export const updatePlace = async (id, values) => {
  const { data, error } = await supabase
    .from("lugar")
    .update(values)
    .eq("id", id)
    .select()
    .single();
  return { data, error };
};

// Guarda la pregunta de un lugar, o la borra si pregunta es null
export const savePlaceQuestion = async (idLugar, pregunta) => {
  if (!pregunta) {
    return await supabase
      .from("pregunta_lugar")
      .delete()
      .eq("id_lugar", idLugar);
  }

  return await supabase
    .from("pregunta_lugar")
    .upsert({ id_lugar: idLugar, ...pregunta });
};

export const deletePlace = async (id) => {
  // Borrar un lugar también borra sus visitas: si ya tiene, solo se desactiva
  const { count, error: visitasError } = await supabase
    .from("visita")
    .select("id", { count: "exact", head: true })
    .eq("id_lugar", id);

  if (visitasError) return { data: null, error: visitasError };

  if (count > 0) {
    const { data, error } = await updatePlace(id, { activo: false });
    return { data, error, softDeleted: true };
  }

  const { data, error } = await supabase
    .from("lugar")
    .delete()
    .eq("id", id)
    .select()
    .single();


  return { data, error };
};

export const toggleConvenio = async (placeId, currentConvenio) => {
  const values = currentConvenio
    ? {
        es_convenio: false,
      }
    : {
        es_convenio: true,
      };

  const { data, error } = await supabase
    .from("lugar")
    .update(values)
    .eq("id", placeId)
    .select()
    .single();

  return { data, error };
};

export const createPlace = async (values) => {
  const { data, error } = await supabase
    .from("lugar")
    .insert(values)
    .select()
    .single();

  return { data, error };
};

export const uploadPlaceImage = async (file) => {
  function normalizeFileName(name) {
    return name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // quita acentos
      .replace(/[^a-zA-Z0-9._-]/g, "-"); // reemplaza espacios y caracteres raros
  }

  const fileName = `${Date.now()}-${normalizeFileName(file.name)}`;

  const { error } = await supabase.storage

    .from("Lugares")

    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabase.storage

    .from("Lugares")

    .getPublicUrl(fileName);

  return data.publicUrl;
};

// QR DE VISITA
// Registra visitas sin promoción ni Premium. Es un token con este método
const METODO_VISITA = "visita";

// Código activo del QR de visita de un lugar, de los que trae getAllPlaces
export const getVisitToken = ({ token_lugar }) =>
  token_lugar.find(({ activo, metodo }) => activo && metodo === METODO_VISITA);

export const deactivateVisitToken = async (idLugar) => {
  return await supabase
    .from("token_lugar")
    .update({ activo: false })
    .eq("id_lugar", idLugar)
    .eq("metodo", METODO_VISITA)
    .eq("activo", true);
};

// Crea el código del QR de visita. El anterior deja de funcionar
export const createVisitToken = async (idLugar) => {
  const { error } = await deactivateVisitToken(idLugar);

  if (error) return { data: null, error };

  return await supabase
    .from("token_lugar")
    .insert({
      id_lugar: idLugar,
      token: crypto.randomUUID().replace(/-/g, "").slice(0, 12),
      metodo: METODO_VISITA,
    })
    .select()
    .single();
};
