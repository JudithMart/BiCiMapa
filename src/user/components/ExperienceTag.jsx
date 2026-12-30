// src/user/components/ExperienceTag.jsx
import {
  defaultExperienceIcon,
  experienceIcons,
} from "../../config/experienceIcons";

// Etiqueta con el ícono y el nombre de una experiencia
function ExperienceTag({ experiencia }) {
  const Icon = experienceIcons[experiencia.slug] || defaultExperienceIcon;

  return (
    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 text-texto text-xs font-medium border border-texto/20">
      <Icon className="shrink-0 text-primary" />
      {experiencia.nombre}
    </span>
  );
}

export default ExperienceTag;
