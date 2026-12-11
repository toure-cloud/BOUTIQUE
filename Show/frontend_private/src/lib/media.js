// src/lib/media.js

const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

/**
 * Construit une URL d'image valide, quel que soit le format renvoyé par l'API.
 * Gère :
 *  - une URL complète (http://... ou https://...)
 *  - un chemin relatif commençant par /media/...
 *  - un chemin relatif sans slash (formations/xxx.jpg)
 *  - un objet { url } ou { image } ou { image_url }
 */
export function getImageUrl(source) {
  if (!source) return null;

  // Si c'est un objet (ex: image sérialisée), on extrait l'URL
  if (typeof source === "object") {
    source = source.url || source.image_url || source.image || null;
  }

  if (!source || typeof source !== "string") return null;

  // URL absolue (http, https, data, blob)
  if (/^(https?:)?\/\//i.test(source) || source.startsWith("data:") || source.startsWith("blob:")) {
    return source;
  }

  // Chemin déjà préfixé par /media/ (Django MEDIA_URL)
  if (source.startsWith("/media/")) {
    return `${MEDIA_BASE}${source}`;
  }

  // Chemin sans slash : on ajoute /media/
  const cleanPath = source.replace(/^\/+/, "");
  return `${MEDIA_BASE}/media/${cleanPath}`;
}