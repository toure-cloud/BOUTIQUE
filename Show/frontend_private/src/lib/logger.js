const isProduction = import.meta.env.PROD;

function sanitizeDetails(details) {
  if (!details || typeof details !== "object") {
    return undefined;
  }
  return {
    status: details.status ?? null,
    code: details.code ?? null,
    method: details.method ?? null,
    url: details.url ?? null,
  };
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
  log: createLogMethod(console.log), // ✅ AJOUTÉ ICI
  info: createLogMethod(console.info),
  warn: createLogMethod(console.warn),
  error: createLogMethod(console.error),
};

export default logger;
