// src/services/adminService.js

import { logger } from "../lib/logger";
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

function validatePayload(data, fieldName = "données") {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new TypeError(`${fieldName} invalides.`);
  }

  return data;
}

function validateFormData(formData) {
  if (!(formData instanceof FormData)) {
    throw new TypeError("Le formulaire doit être une instance de FormData.");
  }

  return formData;
}

function logServiceError(message, error) {
  /*
   * Ne jamais transmettre l'objet Axios complet au logger :
   * il peut contenir Authorization, data, URL ou données privées.
   */
  logger.error(message, {
    status: error?.response?.status ?? null,
    code: error?.code ?? null,
    method: error?.config?.method ?? null,
    url: error?.config?.url ?? null,
  });
}

function withLogging(message, request) {
  return request.catch((error) => {
    logServiceError(message, error);
    throw error;
  });
}

export const adminService = {
  /*
  |--------------------------------------------------------------------------
  | DASHBOARD
  |--------------------------------------------------------------------------
  */

  getDashboardStats: async () => {
    return withLogging(
      "Erreur lors de la récupération des statistiques",
      api.get("/admin/dashboard/stats/").then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | PRODUITS
  |--------------------------------------------------------------------------
  */

  getProduits: async (params = {}) => {
    const response = await api.get("/produits/", {
      params: validateParams(params),
    });

    return response.data;
  },

  getProduit: async (id) => {
    const produitId = validateId(id, "Identifiant produit");

    const response = await api.get(`/produits/${produitId}/`);
    return response.data;
  },

  createProduitWithImages: async (formData, onProgress) => {
    const response = await api.post(
      "/produits/",
      validateFormData(formData),
      {
        onUploadProgress: (progressEvent) => {
          if (
            typeof onProgress === "function" &&
            progressEvent.total
          ) {
            const progress = Math.round(
              (progressEvent.loaded * 100) /
                progressEvent.total
            );

            onProgress(Math.min(100, Math.max(0, progress)));
          }
        },
      }
    );

    return response.data;
  },

  createProduit: async (data) => {
    const response = await api.post(
      "/produits/",
      validatePayload(data)
    );

    return response.data;
  },

  updateProduitWithImages: async (id, formData, onProgress) => {
    const produitId = validateId(id, "Identifiant produit");

    const response = await api.put(
      `/produits/${produitId}/`,
      validateFormData(formData),
      {
        onUploadProgress: (progressEvent) => {
          if (
            typeof onProgress === "function" &&
            progressEvent.total
          ) {
            const progress = Math.round(
              (progressEvent.loaded * 100) /
                progressEvent.total
            );

            onProgress(Math.min(100, Math.max(0, progress)));
          }
        },
      }
    );

    return response.data;
  },

  updateProduit: async (id, data) => {
    const produitId = validateId(id, "Identifiant produit");

    const response = await api.put(
      `/produits/${produitId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteProduit: async (id) => {
    const produitId = validateId(id, "Identifiant produit");

    const response = await api.delete(
      `/produits/${produitId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | ÉVÉNEMENTS
  |--------------------------------------------------------------------------
  */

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

  createEvenementWithImage: async (formData, onProgress) => {
    const response = await api.post(
      "/evenements/",
      validateFormData(formData),
      {
        onUploadProgress: (progressEvent) => {
          if (
            typeof onProgress === "function" &&
            progressEvent.total
          ) {
            const progress = Math.round(
              (progressEvent.loaded * 100) /
                progressEvent.total
            );

            onProgress(Math.min(100, Math.max(0, progress)));
          }
        },
      }
    );

    return response.data;
  },

  createEvenement: async (data) => {
    const response = await api.post(
      "/evenements/",
      validatePayload(data)
    );

    return response.data;
  },

  updateEvenement: async (id, data) => {
    const evenementId = validateId(id, "Identifiant événement");

    const response = await api.put(
      `/evenements/${evenementId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteEvenement: async (id) => {
    const evenementId = validateId(id, "Identifiant événement");

    const response = await api.delete(
      `/evenements/${evenementId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | PARTICIPATIONS
  |--------------------------------------------------------------------------
  */

  getParticipantsEvenements: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des participations",
      api
        .get("/admin/participations/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getParticipantsByEvenement: async (evenementId) => {
    const id = validateId(evenementId, "Identifiant événement");

    return withLogging(
      "Erreur lors de la récupération des participants",
      api
        .get("/admin/participations/", {
          params: { evenement: id },
        })
        .then((response) => response.data)
    );
  },

  updateParticipation: async (id, data) => {
    const participationId = validateId(
      id,
      "Identifiant participation"
    );

    return withLogging(
      "Erreur lors de la modification de la participation",
      api
        .put(
          `/admin/participations/${participationId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteParticipation: async (id) => {
    const participationId = validateId(
      id,
      "Identifiant participation"
    );

    return withLogging(
      "Erreur lors de la suppression de la participation",
      api
        .delete(
          `/admin/participations/${participationId}/`
        )
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | FORMATIONS
  |--------------------------------------------------------------------------
  */

  getFormations: async (params = {}) => {
    const response = await api.get("/formations/", {
      params: validateParams(params),
    });

    return response.data;
  },

  getFormationById: async (id) => {
    const formationId = validateId(id, "Identifiant formation");

    const response = await api.get(
      `/formations/${formationId}/`
    );

    return response.data;
  },

  createFormationWithImage: async (formData, onProgress) => {
    const response = await api.post(
      "/formations/",
      validateFormData(formData),
      {
        onUploadProgress: (progressEvent) => {
          if (
            typeof onProgress === "function" &&
            progressEvent.total
          ) {
            const progress = Math.round(
              (progressEvent.loaded * 100) /
                progressEvent.total
            );

            onProgress(Math.min(100, Math.max(0, progress)));
          }
        },
      }
    );

    return response.data;
  },

  createFormation: async (data) => {
    const response = await api.post(
      "/formations/",
      validatePayload(data)
    );

    return response.data;
  },

  updateFormation: async (id, data) => {
    const formationId = validateId(id, "Identifiant formation");

    const response = await api.put(
      `/formations/${formationId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteFormation: async (id) => {
    const formationId = validateId(id, "Identifiant formation");

    const response = await api.delete(
      `/formations/${formationId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | INSCRIPTIONS FORMATIONS
  |--------------------------------------------------------------------------
  */

  getInscriptionsFormations: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des inscriptions formation",
      api
        .get("/admin/inscriptions-formation/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getInscriptionFormationById: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors de la récupération de l'inscription formation",
      api
        .get(
          `/admin/inscriptions-formation/${inscriptionId}/`
        )
        .then((response) => response.data)
    );
  },

  updateInscriptionFormation: async (id, data) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors de la modification de l'inscription formation",
      api
        .patch(
          `/admin/inscriptions-formation/${inscriptionId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteInscriptionFormation: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors de la suppression de l'inscription formation",
      api
        .delete(
          `/admin/inscriptions-formation/${inscriptionId}/`
        )
        .then((response) => response.data)
    );
  },

  // ✅ ALIAS pour la compatibilité avec InscriptionsFormations.jsx
  deleteInscription: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors de la suppression de l'inscription",
      api
        .delete(
          `/admin/inscriptions-formation/${inscriptionId}/`
        )
        .then((response) => response.data)
    );
  },

  validerPaiementInscription: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors de la validation du paiement",
      api
        .post(
          `/admin/inscriptions-formation/${inscriptionId}/valider_paiement/`
        )
        .then((response) => response.data)
    );
  },

  refuserInscription: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors du refus de l'inscription",
      api
        .post(
          `/admin/inscriptions-formation/${inscriptionId}/refuser/`
        )
        .then((response) => response.data)
    );
  },

  genererCodeAcces: async (inscriptionId, data = {}) => {
    const id = validateId(
      inscriptionId,
      "Identifiant inscription formation"
    );

    return withLogging(
      "Erreur lors de la génération du code d'accès",
      api
        .post(
          `/admin/inscriptions-formation/${id}/generer_code/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | CODES D'ACCÈS
  |--------------------------------------------------------------------------
  */

  getCodesAcces: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des codes d'accès",
      api
        .get("/admin/codes-acces/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getCodeAccesById: async (id) => {
    const codeId = validateId(id, "Identifiant code d'accès");

    return withLogging(
      "Erreur lors de la récupération du code d'accès",
      api
        .get(`/admin/codes-acces/${codeId}/`)
        .then((response) => response.data)
    );
  },

  deleteCodeAcces: async (id) => {
    const codeId = validateId(id, "Identifiant code d'accès");

    return withLogging(
      "Erreur lors de la suppression du code d'accès",
      api
        .delete(`/admin/codes-acces/${codeId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | TRANSACTIONS
  |--------------------------------------------------------------------------
  */

  getTransactions: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des transactions",
      api
        .get("/admin/transactions/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getTransactionById: async (id) => {
    const transactionId = validateId(
      id,
      "Identifiant transaction"
    );

    return withLogging(
      "Erreur lors de la récupération de la transaction",
      api
        .get(`/admin/transactions/${transactionId}/`)
        .then((response) => response.data)
    );
  },

  updateTransaction: async (id, data) => {
    const transactionId = validateId(
      id,
      "Identifiant transaction"
    );

    return withLogging(
      "Erreur lors de la modification de la transaction",
      api
        .patch(
          `/admin/transactions/${transactionId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | CLIENTS
  |--------------------------------------------------------------------------
  */

  getClients: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des clients",
      api
        .get("/admin/clients/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getClient: async (id) => {
    const clientId = validateId(id, "Identifiant client");

    return withLogging(
      "Erreur lors de la récupération du client",
      api
        .get(`/admin/clients/${clientId}/`)
        .then((response) => response.data)
    );
  },

  createClient: async (data) => {
    return withLogging(
      "Erreur lors de la création du client",
      api
        .post("/admin/clients/", validatePayload(data))
        .then((response) => response.data)
    );
  },

  updateClient: async (id, data) => {
    const clientId = validateId(id, "Identifiant client");

    return withLogging(
      "Erreur lors de la modification du client",
      api
        .put(
          `/admin/clients/${clientId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteClient: async (id) => {
    const clientId = validateId(id, "Identifiant client");

    return withLogging(
      "Erreur lors de la suppression du client",
      api
        .delete(`/admin/clients/${clientId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | RENDEZ-VOUS
  |--------------------------------------------------------------------------
  */

  getRendezVous: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des rendez-vous",
      api
        .get("/admin/rendezvous/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getRendezVousById: async (id) => {
    const rendezVousId = validateId(
      id,
      "Identifiant rendez-vous"
    );

    return withLogging(
      "Erreur lors de la récupération du rendez-vous",
      api
        .get(`/admin/rendezvous/${rendezVousId}/`)
        .then((response) => response.data)
    );
  },

  updateRendezVous: async (id, data) => {
    const rendezVousId = validateId(
      id,
      "Identifiant rendez-vous"
    );

    return withLogging(
      "Erreur lors de la modification du rendez-vous",
      api
        .patch(
          `/admin/rendezvous/${rendezVousId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteRendezVous: async (id) => {
    const rendezVousId = validateId(
      id,
      "Identifiant rendez-vous"
    );

    return withLogging(
      "Erreur lors de la suppression du rendez-vous",
      api
        .delete(`/admin/rendezvous/${rendezVousId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | COMMANDES
  |--------------------------------------------------------------------------
  */

  getCommandes: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des commandes",
      api
        .get("/admin/commandes/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getCommande: async (id) => {
    const commandeId = validateId(id, "Identifiant commande");

    return withLogging(
      "Erreur lors de la récupération de la commande",
      api
        .get(`/admin/commandes/${commandeId}/`)
        .then((response) => response.data)
    );
  },

  getCommandeDetails: async (id) => {
    const commandeId = validateId(id, "Identifiant commande");

    return withLogging(
      "Erreur lors de la récupération des détails de la commande",
      api
        .get(`/admin/commandes/${commandeId}/`)
        .then((response) => response.data)
    );
  },

  updateCommande: async (id, data) => {
    const commandeId = validateId(id, "Identifiant commande");

    return withLogging(
      "Erreur lors de la modification de la commande",
      api
        .patch(
          `/admin/commandes/${commandeId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteCommande: async (id) => {
    const commandeId = validateId(id, "Identifiant commande");

    return withLogging(
      "Erreur lors de la suppression de la commande",
      api
        .delete(`/admin/commandes/${commandeId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | INSCRIPTIONS RELOOKING
  |--------------------------------------------------------------------------
  */

  getInscriptionsRelooking: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des inscriptions relooking",
      api
        .get("/admin/inscriptions-relooking/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  getInscriptionRelookingById: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription relooking"
    );

    return withLogging(
      "Erreur lors de la récupération de l'inscription relooking",
      api
        .get(
          `/admin/inscriptions-relooking/${inscriptionId}/`
        )
        .then((response) => response.data)
    );
  },

  updateInscriptionRelooking: async (id, data) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription relooking"
    );

    return withLogging(
      "Erreur lors de la modification de l'inscription relooking",
      api
        .patch(
          `/admin/inscriptions-relooking/${inscriptionId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteInscriptionRelooking: async (id) => {
    const inscriptionId = validateId(
      id,
      "Identifiant inscription relooking"
    );

    return withLogging(
      "Erreur lors de la suppression de l'inscription relooking",
      api
        .delete(
          `/admin/inscriptions-relooking/${inscriptionId}/`
        )
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | FORFAITS
  |--------------------------------------------------------------------------
  */

  getForfaits: async (params = {}) => {
    const response = await api.get("/forfaits/", {
      params: validateParams(params),
    });

    return response.data;
  },

  createForfait: async (data) => {
    const response = await api.post(
      "/forfaits/",
      validatePayload(data)
    );

    return response.data;
  },

  updateForfait: async (id, data) => {
    const forfaitId = validateId(id, "Identifiant forfait");

    const response = await api.put(
      `/forfaits/${forfaitId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteForfait: async (id) => {
    const forfaitId = validateId(id, "Identifiant forfait");

    const response = await api.delete(
      `/forfaits/${forfaitId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | RELOOKING FEMME
  |--------------------------------------------------------------------------
  */

  getRubriquesFemme: async (params = {}) => {
    const response = await api.get("/relooking-femme/", {
      params: validateParams(params),
    });

    return response.data;
  },

  createRubriqueFemme: async (data) => {
    const response = await api.post(
      "/relooking-femme/",
      validatePayload(data)
    );

    return response.data;
  },

  updateRubriqueFemme: async (id, data) => {
    const rubriqueId = validateId(id, "Identifiant rubrique");

    const response = await api.put(
      `/relooking-femme/${rubriqueId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteRubriqueFemme: async (id) => {
    const rubriqueId = validateId(id, "Identifiant rubrique");

    const response = await api.delete(
      `/relooking-femme/${rubriqueId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | RELOOKING HOMME
  |--------------------------------------------------------------------------
  */

  getRubriquesHomme: async (params = {}) => {
    const response = await api.get("/relooking-homme/", {
      params: validateParams(params),
    });

    return response.data;
  },

  createRubriqueHomme: async (data) => {
    const response = await api.post(
      "/relooking-homme/",
      validatePayload(data)
    );

    return response.data;
  },

  updateRubriqueHomme: async (id, data) => {
    const rubriqueId = validateId(id, "Identifiant rubrique");

    const response = await api.put(
      `/relooking-homme/${rubriqueId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteRubriqueHomme: async (id) => {
    const rubriqueId = validateId(id, "Identifiant rubrique");

    const response = await api.delete(
      `/relooking-homme/${rubriqueId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | ATELIERS
  |--------------------------------------------------------------------------
  */

  getAteliers: async (params = {}) => {
    const response = await api.get("/ateliers/", {
      params: validateParams(params),
    });

    return response.data;
  },

  createAtelier: async (data) => {
    const response = await api.post(
      "/ateliers/",
      validatePayload(data)
    );

    return response.data;
  },

  updateAtelier: async (id, data) => {
    const atelierId = validateId(id, "Identifiant atelier");

    const response = await api.put(
      `/ateliers/${atelierId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteAtelier: async (id) => {
    const atelierId = validateId(id, "Identifiant atelier");

    const response = await api.delete(
      `/ateliers/${atelierId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | AVIS PRODUITS
  |--------------------------------------------------------------------------
  */

  getAvisProduits: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des avis produits",
      api
        .get("/admin/avis-produits/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  approuverAvis: async (id, approuve = true) => {
    const avisId = validateId(id, "Identifiant avis");

    if (typeof approuve !== "boolean") {
      throw new TypeError("La valeur d'approbation doit être booléenne.");
    }

    return withLogging(
      "Erreur lors de la modification de l'avis",
      api
        .patch(`/admin/avis-produits/${avisId}/`, {
          est_approuve: approuve,
        })
        .then((response) => response.data)
    );
  },

  deleteAvis: async (id) => {
    const avisId = validateId(id, "Identifiant avis");

    return withLogging(
      "Erreur lors de la suppression de l'avis",
      api
        .delete(`/admin/avis-produits/${avisId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | PROMOTIONS
  |--------------------------------------------------------------------------
  */

  getPromotions: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des promotions",
      api
        .get("/admin/promotions/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  createPromotion: async (data) => {
    return withLogging(
      "Erreur lors de la création de la promotion",
      api
        .post("/admin/promotions/", validatePayload(data))
        .then((response) => response.data)
    );
  },

  updatePromotion: async (id, data) => {
    const promotionId = validateId(
      id,
      "Identifiant promotion"
    );

    return withLogging(
      "Erreur lors de la modification de la promotion",
      api
        .put(
          `/admin/promotions/${promotionId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deletePromotion: async (id) => {
    const promotionId = validateId(
      id,
      "Identifiant promotion"
    );

    return withLogging(
      "Erreur lors de la suppression de la promotion",
      api
        .delete(`/admin/promotions/${promotionId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | WISHLISTS
  |--------------------------------------------------------------------------
  */

  getWishlists: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des wishlists",
      api
        .get("/admin/wishlists/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | CONTACTS
  |--------------------------------------------------------------------------
  */

  getContacts: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des contacts",
      api
        .get("/admin/contacts/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  updateContact: async (id, data) => {
    const contactId = validateId(id, "Identifiant contact");

    return withLogging(
      "Erreur lors de la modification du contact",
      api
        .patch(
          `/admin/contacts/${contactId}/`,
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  deleteContact: async (id) => {
    const contactId = validateId(id, "Identifiant contact");

    return withLogging(
      "Erreur lors de la suppression du contact",
      api
        .delete(`/admin/contacts/${contactId}/`)
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | NOTIFICATIONS
  |--------------------------------------------------------------------------
  */

  getNotifications: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des notifications",
      api
        .get("/admin/notifications/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  createNotification: async (data) => {
    return withLogging(
      "Erreur lors de la création de la notification",
      api
        .post(
          "/admin/notifications/",
          validatePayload(data)
        )
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | PANIERS
  |--------------------------------------------------------------------------
  */

  getPaniers: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des paniers",
      api
        .get("/admin/paniers/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },

  /*
  |--------------------------------------------------------------------------
  | PARAMÈTRES
  |--------------------------------------------------------------------------
  */

  getSiteSettings: async () => {
    const response = await api.get("/admin/site-settings/");
    return response.data;
  },

  updateSiteSettings: async (id, data) => {
    const settingsId = validateId(
      id,
      "Identifiant paramètres"
    );

    const response = await api.put(
      `/admin/site-settings/${settingsId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  getMoyensPaiement: async (params = {}) => {
    const response = await api.get(
      "/admin/moyens-paiement/",
      {
        params: validateParams(params),
      }
    );

    return response.data;
  },

  createMoyenPaiement: async (data) => {
    const response = await api.post(
      "/admin/moyens-paiement/",
      validatePayload(data)
    );

    return response.data;
  },

  updateMoyenPaiement: async (id, data) => {
    const moyenId = validateId(
      id,
      "Identifiant moyen de paiement"
    );

    const response = await api.put(
      `/admin/moyens-paiement/${moyenId}/`,
      validatePayload(data)
    );

    return response.data;
  },

  deleteMoyenPaiement: async (id) => {
    const moyenId = validateId(
      id,
      "Identifiant moyen de paiement"
    );

    const response = await api.delete(
      `/admin/moyens-paiement/${moyenId}/`
    );

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | LOGS ADMIN
  |--------------------------------------------------------------------------
  */

  getLogs: async (params = {}) => {
    return withLogging(
      "Erreur lors de la récupération des journaux",
      api
        .get("/admin/admin-logs/", {
          params: validateParams(params),
        })
        .then((response) => response.data)
    );
  },
};

export default adminService;