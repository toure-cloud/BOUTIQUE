// src/lib/media.js
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL || "").replace(/\/+$/, "");

export function getMediaUrl(path) {
  if (!path) return "";
  // Si c'est déjà une URL complète (http/https), on la laisse telle quelle
  if (path.startsWith("http")) return path;
  
  // On s'assure qu'il y a bien un slash entre la base et le chemin
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  
  return `${MEDIA_BASE}${cleanPath}`;
}