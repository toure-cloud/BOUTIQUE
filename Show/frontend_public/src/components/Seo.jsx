// src/components/Seo.jsx
import React from 'react';
import { Helmet } from 'react-helmet-async';

const BASE_URL = import.meta.env.VITE_SITE_URL || 'https://www.madametibetia.com';
const DEFAULT_IMAGE = `${BASE_URL}/og-image.jpg`;
const SITE_NAME = 'Madame Tibetia';
const DEFAULT_DESC =
  "Madame Tibetia : formations en ligne, relooking, boutique élégante et magazine Elegance Times. Abidjan, Côte d'Ivoire.";

/**
 * Composant SEO réutilisable.
 * @param {string} title       Titre de la page (sans le nom du site)
 * @param {string} description Description (150–160 caractères idéalement)
 * @param {string} image       URL absolue ou relative de l'image OG
 * @param {string} path        Chemin canonique (ex. "/formations/3")
 * @param {string} type        "website" | "article" | "product"
 * @param {object} jsonLd      Données structurées (optionnel)
 * @param {boolean} noindex    true pour exclure de l'index (panier, checkout…)
 */
export default function Seo({
  title,
  description = DEFAULT_DESC,
  image,
  path = '/',
  type = 'website',
  jsonLd,
  noindex = false,
}) {
  const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
  const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;
  const img =
    image && (image.startsWith('http') ? image : `${BASE_URL}${image}`);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex,nofollow' : 'index,follow'} />
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {img && <meta property="og:image" content={img} />}
      <meta property="og:locale" content="fr_FR" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {img && <meta name="twitter:image" content={img} />}

      {/* JSON-LD */}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}