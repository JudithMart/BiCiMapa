// Funciones de fechas compartidas por la app

// La base guarda las fechas en UTC pero sin indicarlo. Sin este ajuste, el
// navegador las toma como hora local y quedan 6 horas desfasadas en Morelia
export const parseDbDate = (fecha) => {
  if (!fecha) return null;

  const tieneZona = /(Z|[+-]\d{2}:?\d{2})$/.test(fecha);
  return new Date(tieneZona ? fecha : `${fecha}Z`);
};

// Convierte una fecha a "AAAA-MM-DD" en hora local
export const toLocalDay = (fecha = new Date()) =>
  fecha.toLocaleDateString("en-CA");
