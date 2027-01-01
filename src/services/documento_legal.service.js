// src/services/documento_legal.service.js
import { supabase } from "../lib/supabase";

// Documento legal por su slug: "privacidad" o "terminos"
export const getDocumentoLegal = async (slug) => {
  return await supabase
    .from("documento_legal")
    .select("*")
    .eq("slug", slug)
    .single();
};
