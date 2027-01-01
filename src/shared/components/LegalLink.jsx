// src/shared/components/LegalLink.jsx
import { legalDocuments } from "../../config/legalDocuments";

// Enlace a un documento legal. Se abre en otra pestaña para no perder lo que
// la persona estaba haciendo
function LegalLink({ slug, children }) {
  const { label, path } = legalDocuments[slug];

  return (
    <a
      href={path}
      target="_blank"
      rel="noopener"
      className="text-primary underline underline-offset-2"
    >
      {children || label}
    </a>
  );
}

export default LegalLink;
