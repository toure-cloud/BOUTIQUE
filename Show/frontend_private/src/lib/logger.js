const isProduction = import.meta.env.PROD;

/**
 * Extrait et nettoie les informations d'une erreur (Axios ou standard)
 * pour éviter de logger des objets complets (tokens, requêtes, etc.).
 */
function sanitizeDetails(details) {
  if (!details) return undefined;

  // 1. Si c'est une erreur Axios (qui a un objet response ou request)
  if (details.isAxiosError || details.config || details.response) {
    return {
      status: details.response?.status ?? null,
      code: details.code ?? null,
      method: details.config?.method?.toUpperCase() ?? null,
      url: details.config?.url ?? null,
      // On ajoute le message d'erreur du backend si disponible (utile pour le 500)
      message: details.response?.data?.detail || details.response?.data?.error || details.message || null,
    };
  }

  // 2. Si c'est un objet d'erreur standard
  if (typeof details === "object" && details !== null) {
    return {
      status: details.status ?? null,
      code: details.code ?? null,
      method: details.method ?? null,
      url: details.url ?? null,
      message: details.message ?? null,
    };
  }

  return String(details);
}

const createLogMethod = (consoleMethod) => (message, details = undefined) => {
  if (isProduction) return; // Pas de logs en production

  const safeDetails = sanitizeDetails(details);
  
  if (safeDetails) {
    consoleMethod(message, safeDetails);
  } else {
    consoleMethod(message);
  }
};

export const logger = {
  log: createLogMethod(console.log),   
  info: createLogMethod(console.info),
  warn: createLogMethod(console.warn),
  error: createLogMethod(console.error),
};

export default logger;