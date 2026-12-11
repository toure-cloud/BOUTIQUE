// src/services/inscriptionService.js

import api from "./api";

const VALID_STATUTS = new Set([
  "en_attente",
  "confirmee",
  "annulee",
  "refusee",
  "payee",
  "terminee",
]);

function validateId(id, fieldName = "identifiant") {
  if (
    id === null ||
    id === undefined ||
    id === "" ||
    !/^[1-9]\d*$/.test(String(id))
  ) {
    throw new TypeError(`${fieldName} invalide.`);
  }

  return String(id);
}

function validateParams(params) {
  if (!params || typeof params !== "object" || Array.isArray(params)) {
    throw new TypeError("Les paramètres doivent être un objet.");
  }

  return params;
}

function validateStatut(statut) {
  if (typeof statut !== "string" || !VALID_STATUTS.has(statut)) {
    throw new TypeError("Statut d'inscription invalide.");
  }

  return statut;
}

export const inscriptionService = {
  /*
  |--------------------------------------------------------------------------
  | Inscriptions
  |--------------------------------------------------------------------------
  */

  getInscriptions: async (params = {}) => {
    const response = await api.get("/inscriptions/", {
      params: validateParams(params),
    });

    return response.data;
  },

  getInscriptionsByEvenement: async (evenementId) => {
    const id = validateId(evenementId, "Identifiant événement");

    const response = await api.get("/inscriptions/", {
      params: { evenement: id },
    });

    return response.data;
  },

  updateStatut: async (id, statut) => {
    const inscriptionId = validateId(id, "Identifiant inscription");

    const response = await api.patch(
      `/inscriptions/${inscriptionId}/`,
      {
        statut: validateStatut(statut),
      }
    );

    return response.data;
  },

  confirmer: async (id) => {
    const inscriptionId = validateId(id, "Identifiant inscription");

    const response = await api.post(
      `/inscriptions/${inscriptionId}/confirmer/`
    );

    return response.data;
  },

  annuler: async (id) => {
    const inscriptionId = validateId(id, "Identifiant inscription");

    const response = await api.post(
      `/inscriptions/${inscriptionId}/annuler/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | Export CSV
  |--------------------------------------------------------------------------
  */

  exporterCSV: async (evenementId) => {
    const id = validateId(evenementId, "Identifiant événement");

    const response = await api.get("/inscriptions/export/", {
      params: { evenement: id },
      responseType: "blob",
      headers: {
        Accept: "text/csv, application/octet-stream",
      },
    });

    return response.data;
  },
};

export default inscriptionService;
