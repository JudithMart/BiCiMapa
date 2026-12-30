// src/user/components/ChallengeProgress.jsx

// Barra con el avance del usuario en el reto del mes
function ChallengeProgress({ reto, verbo = "Llevas" }) {
  const { completadas, requeridas } = reto;

  return (
    <div>
      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div
          className="bg-primary h-1.5 rounded-full"
          style={{ width: `${(completadas * 100) / requeridas}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-gray-500">
        {verbo} {completadas} de {requeridas}{" "}
        {requeridas === 1 ? "lugar" : "lugares"}
      </p>
    </div>
  );
}

export default ChallengeProgress;
