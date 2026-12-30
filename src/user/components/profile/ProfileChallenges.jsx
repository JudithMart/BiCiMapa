// src/user/components/profile/ProfileChallenges.jsx
import ProfileChallengeCard from "./ProfileChallengeCard";

// Grupo de retos con su título. No se muestra si está vacío
function ChallengeGroup({ title, retos, children }) {
  if (retos.length === 0) return null;

  return (
    <section className="mt-5">
      <h2 className="px-1 mb-2 text-base font-semibold text-texto">
        {title} ({retos.length})
      </h2>
      <div className="flex flex-col gap-3">{retos.map(children)}</div>
    </section>
  );
}

// Retos del usuario: los que le faltan, los cumplidos y los que terminaron
function ProfileChallenges({ retos, onOpenChallenge }) {
  const { pendientes, cumplidos, terminados } = retos;

  if (pendientes.length + cumplidos.length + terminados.length === 0) {
    return (
      <p className="mt-6 text-center text-sm text-gray-500">
        Por ahora no hay retos. Vuelve pronto.
      </p>
    );
  }

  return (
    <>
      <ChallengeGroup title="Por cumplir" retos={pendientes}>
        {(reto, index) => (
          <ProfileChallengeCard
            key={reto.id}
            reto={reto}
            isOpen
            // En el mapa solo se abre el reto activo más reciente
            onOpenChallenge={index === 0 ? onOpenChallenge : undefined}
          />
        )}
      </ChallengeGroup>

      <ChallengeGroup title="Cumplidos" retos={cumplidos}>
        {(reto) => <ProfileChallengeCard key={reto.id} reto={reto} />}
      </ChallengeGroup>

      <ChallengeGroup title="Terminaron sin completarse" retos={terminados}>
        {(reto) => <ProfileChallengeCard key={reto.id} reto={reto} />}
      </ChallengeGroup>
    </>
  );
}

export default ProfileChallenges;
