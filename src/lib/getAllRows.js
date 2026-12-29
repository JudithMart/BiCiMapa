// Supabase entrega máximo 1000 filas por consulta. Esta función pide las
// páginas necesarias para no dejar registros fuera de los reportes
const FILAS_POR_PAGINA = 1000;

// "crearConsulta" debe devolver una consulta nueva cada vez que se llama
export const getAllRows = async (crearConsulta) => {
  const filas = [];

  while (true) {
    const { data, error } = await crearConsulta()
      .order("id")
      .range(filas.length, filas.length + FILAS_POR_PAGINA - 1);

    if (error) return { data: null, error };

    filas.push(...data);

    if (data.length < FILAS_POR_PAGINA) return { data: filas, error: null };
  }
};
