// src/services/evenementService.js

import api from "./api";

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

function validateNotes(notes) {
  if (notes === null || notes === undefined) {
    return "";
  }

  if (typeof notes !== "string") {
    throw new TypeError("Les notes doivent être du texte.");
  }

  /*
   * Cette limite frontend améliore l'expérience utilisateur.
   * La validation réelle doit aussi être faite dans Django.
   */
  if (notes.length > 5_000) {
    throw new TypeError(
      "Les notes ne peuvent pas dépasser 5000 caractères."
    );
  }

  return notes;
}

export const evenementService = {
  getEvenements: async (params = {}) => {
    const response = await api.get("/evenements/", {
      params: validateParams(params),
    });

    return response.data;
  },

  getEvenementById: async (id) => {
    const evenementId = validateId(id, "Identifiant événement");

    const response = await api.get(
      `/evenements/${evenementId}/`
    );

    return response.data;
  },

  participer: async (id, notes = "") => {
    const evenementId = validateId(id, "Identifiant événement");

    const response = await api.post(
      `/evenements/${evenementId}/participer/`,
      {
        notes: validateNotes(notes),
      }
    );

    return response.data;
  },

  getParticipants: async (id) => {
    const evenementId = validateId(id, "Identifiant événement");

    const response = await api.get(
      `/evenements/${evenementId}/participants/`
    );

    return response.data;
  },
};

export default evenementService;
