// Supabase entrega máximo 1000 filas por consulta. Esta función pide las
// páginas necesarias para no dejar registros fuera de los reportes
const FILAS_POR_PAGINA = 1000;

// "crearConsulta" debe devolver una consulta nueva cada vez que se llama.
// "llave": columnas que identifican cada fila, para que las páginas no se repitan
export const getAllRows = async (crearConsulta, llave = ["id"]) => {
  const filas = [];

  while (true) {
    const consulta = llave.reduce(
      (actual, columna) => actual.order(columna),
      crearConsulta(),
    );
    const { data, error } = await consulta.range(
      filas.length,
      filas.length + FILAS_POR_PAGINA - 1,
    );

    if (error) return { data: null, error };

    filas.push(...data);

    if (data.length < FILAS_POR_PAGINA) return { data: filas, error: null };
  }
};
