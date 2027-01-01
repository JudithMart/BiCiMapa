// src/admin/utils/passportUsers.js
import { buildPassports } from "../../user/utils/passportProgress";

// Junta los sellos de cada persona
const groupByUser = (sellos) => {
  const grupos = new Map();

  sellos.forEach((sello) => {
    const grupo = grupos.get(sello.id_usuario);

    if (grupo) grupo.push(sello);
    else grupos.set(sello.id_usuario, [sello]);
  });

  return [...grupos.values()];
};

// Avance de cada persona en los pasaportes donde ya tiene sellos, primero el
// más reciente. pasaportes: ver getPasaportes; sellos: ver getAllStamps
export const buildPassportUsers = (pasaportes, sellos) =>
  groupByUser(sellos)
    .flatMap((sellosUsuario) => {
      const { id_usuario, usuario } = sellosUsuario[0];

      return buildPassports(pasaportes, {
        sellos: sellosUsuario,
        recompensas: [],
      })
        .map((pasaporte) => ({
          id: `${id_usuario}-${pasaporte.id}`,
          usuario,
          pasaporte,
          ultimoSello: sellosUsuario
            .filter(({ id_pasaporte }) => id_pasaporte === pasaporte.id)
            .map(({ fecha }) => fecha)
            .sort()
            .at(-1),
        }))
        .filter(({ ultimoSello }) => ultimoSello);
    })
    .sort((a, b) => b.ultimoSello.localeCompare(a.ultimoSello));
