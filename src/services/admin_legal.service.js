// src/services/admin_legal.service.js
import { supabase } from "../lib/supabase";

export const getAllLegalDocuments = async () => {
  return await supabase.from("documento_legal").select("*").order("slug");
};

// Guarda el texto y la fecha de la última actualización, que ve la gente
export const updateLegalDocument = async (slug, contenido) => {
  return await supabase
    .from("documento_legal")
    .update({ contenido, updated_at: new Date().toISOString() })
    .eq("slug", slug)
    .select()
    .single();
};
