// src/user/components/ChallengeProgress.jsx
import ProgressBar from "./ProgressBar";

// Barra con el avance del usuario en el reto del mes
function ChallengeProgress({ reto, verbo = "Llevas" }) {
  const { completadas, requeridas } = reto;

  return (
    <div>
      <ProgressBar
        value={completadas}
        total={requeridas}
        label="Avance del reto"
      />
      <p className="mt-1 text-xs text-gray-500">
        {verbo} {completadas} de {requeridas}{" "}
        {requeridas === 1 ? "lugar" : "lugares"}
      </p>
    </div>
  );
}

export default ChallengeProgress;
