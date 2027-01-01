// src/user/components/SocialLink.jsx
import {
  FaFacebook,
  FaInstagram,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { LuGlobe } from "react-icons/lu";
import { getSocialNetwork, isSecureUrl } from "../../lib/redSocial";

const ICONS = {
  instagram: FaInstagram,
  facebook: FaFacebook,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  x: FaXTwitter,
};

// Enlace a la red social de un lugar, con el ícono que le corresponde
function SocialLink({ url }) {
  if (!isSecureUrl(url)) return null;

  const red = getSocialNetwork(url);
  const Icon = ICONS[red?.id] ?? LuGlobe;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener"
      className="flex items-center gap-2 w-fit min-h-11 mt-3 text-sm font-medium text-primary"
    >
      <Icon className="text-xl" />
      {red ? `Síguelos en ${red.nombre}` : "Visita su página"}
    </a>
  );
}

export default SocialLink;
