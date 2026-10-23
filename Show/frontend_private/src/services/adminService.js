// src/services/adminService.js
import { logger } from '../lib/logger';
import api from "./api";

export const adminService = {
  // =============================================
  // DASHBOARD
  // =============================================
  getDashboardStats: async () => {
    try {
      const response = await api.get("/admin/dashboard/stats/");
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur dashboard stats:", error);
      throw error;
    }
  },

  // =============================================
  // PRODUITS
  // =============================================
  getProduits: async (params = {}) => {
    const response = await api.get("/produits/", { params });
    return response.data;
  },

  getProduit: async (id) => {
    const response = await api.get(`/produits/${id}/`);
    return response.data;
  },

  createProduitWithImages: async (formData, onProgress) => {
    const response = await api.post("/produits/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },

  createProduit: async (data) => {
    const response = await api.post("/produits/", data);
    return response.data;
  },

  updateProduitWithImages: async (id, formData, onProgress) => {
    const response = await api.put(`/produits/${id}/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },

  updateProduit: async (id, data) => {
    const response = await api.put(`/produits/${id}/`, data);
    return response.data;
  },

  deleteProduit: async (id) => {
    const response = await api.delete(`/produits/${id}/`);
    return response.data;
  },

  // =============================================
  // ÉVÉNEMENTS
  // =============================================
  getEvenements: async (params = {}) => {
    const response = await api.get("/evenements/", { params });
    return response.data;
  },

  getEvenementById: async (id) => {
    const response = await api.get(`/evenements/${id}/`);
    return response.data;
  },

  createEvenementWithImage: async (formData, onProgress) => {
    const response = await api.post("/evenements/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },

  createEvenement: async (data) => {
    const response = await api.post("/evenements/", data);
    return response.data;
  },

  updateEvenement: async (id, data) => {
    const response = await api.put(`/evenements/${id}/`, data);
    return response.data;
  },

  deleteEvenement: async (id) => {
    const response = await api.delete(`/evenements/${id}/`);
    return response.data;
  },

  // =============================================
  // PARTICIPATIONS ÉVÉNEMENTS
  // =============================================
  getParticipantsEvenements: async (params = {}) => {
    try {
      const response = await api.get("/admin/participations/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getParticipantsEvenements:", error);
      throw error;
    }
  },

  getParticipantsByEvenement: async (evenementId) => {
    try {
      const response = await api.get("/admin/participations/", {
        params: { evenement: evenementId },
      });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getParticipantsByEvenement:", error);
      throw error;
    }
  },

  updateParticipation: async (id, data) => {
    try {
      const response = await api.put(`/admin/participations/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateParticipation:", error);
      throw error;
    }
  },

  deleteParticipation: async (id) => {
    try {
      const response = await api.delete(`/admin/participations/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteParticipation:", error);
      throw error;
    }
  },

  // =============================================
  // FORMATIONS
  // =============================================
  getFormations: async (params = {}) => {
    const response = await api.get("/formations/", { params });
    return response.data;
  },

  getFormationById: async (id) => {
    const response = await api.get(`/formations/${id}/`);
    return response.data;
  },

  createFormationWithImage: async (formData, onProgress) => {
    const response = await api.post("/formations/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  },

  createFormation: async (data) => {
    const response = await api.post("/formations/", data);
    return response.data;
  },

  updateFormation: async (id, data) => {
    const response = await api.put(`/formations/${id}/`, data);
    return response.data;
  },

  deleteFormation: async (id) => {
    const response = await api.delete(`/formations/${id}/`);
    return response.data;
  },

  // =============================================
  // INSCRIPTIONS FORMATIONS (ADMIN)
  // =============================================
  getInscriptionsFormations: async (params = {}) => {
    try {
      const response = await api.get("/admin/inscriptions-formation/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getInscriptionsFormations:", error);
      throw error;
    }
  },

  getInscriptionFormationById: async (id) => {
    try {
      const response = await api.get(`/admin/inscriptions-formation/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getInscriptionFormationById:", error);
      throw error;
    }
  },

  updateInscriptionFormation: async (id, data) => {
    try {
      const response = await api.patch(`/admin/inscriptions-formation/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateInscriptionFormation:", error);
      logger.error("📋 Réponse:", error.response?.data);
      throw error;
    }
  },

  deleteInscriptionFormation: async (id) => {
    try {
      const response = await api.delete(`/admin/inscriptions-formation/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteInscriptionFormation:", error);
      throw error;
    }
  },

  // Actions custom (validation manuelle, refus, génération de code)
  validerPaiementInscription: async (id) => {
    try {
      const response = await api.post(`/admin/inscriptions-formation/${id}/valider_paiement/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur validerPaiementInscription:", error);
      logger.error("📋 Réponse:", error.response?.data);
      throw error;
    }
  },

  refuserInscription: async (id) => {
    try {
      const response = await api.post(`/admin/inscriptions-formation/${id}/refuser/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur refuserInscription:", error);
      logger.error("📋 Réponse:", error.response?.data);
      throw error;
    }
  },

  genererCodeAcces: async (inscriptionId, data = {}) => {
    try {
      const response = await api.post(
        `/admin/inscriptions-formation/${inscriptionId}/generer_code/`,
        data
      );
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur genererCodeAcces:", error);
      logger.error("📋 Réponse:", error.response?.data);
      throw error;
    }
  },

  // =============================================
  // CODES D'ACCÈS FORMATIONS (ADMIN)
  // =============================================
  getCodesAcces: async (params = {}) => {
    try {
      const response = await api.get("/admin/codes-acces/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getCodesAcces:", error);
      throw error;
    }
  },

  getCodeAccesById: async (id) => {
    try {
      const response = await api.get(`/admin/codes-acces/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getCodeAccesById:", error);
      throw error;
    }
  },

  deleteCodeAcces: async (id) => {
    try {
      const response = await api.delete(`/admin/codes-acces/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteCodeAcces:", error);
      throw error;
    }
  },

  // =============================================
  // TRANSACTIONS PAIEMENT (ADMIN)
  // =============================================
  getTransactions: async (params = {}) => {
    try {
      const response = await api.get("/admin/transactions/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getTransactions:", error);
      throw error;
    }
  },

  getTransactionById: async (id) => {
    try {
      const response = await api.get(`/admin/transactions/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getTransactionById:", error);
      throw error;
    }
  },

  updateTransaction: async (id, data) => {
    try {
      const response = await api.patch(`/admin/transactions/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateTransaction:", error);
      throw error;
    }
  },

  // =============================================
  // CLIENTS (ADMIN)
  // =============================================
  getClients: async (params = {}) => {
    try {
      const response = await api.get("/admin/clients/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getClients:", error);
      throw error;
    }
  },

  getClient: async (id) => {
    try {
      const response = await api.get(`/admin/clients/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getClient:", error);
      throw error;
    }
  },

  createClient: async (data) => {
    try {
      const response = await api.post("/admin/clients/", data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur createClient:", error);
      throw error;
    }
  },

  updateClient: async (id, data) => {
    try {
      const response = await api.put(`/admin/clients/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateClient:", error);
      throw error;
    }
  },

  deleteClient: async (id) => {
    try {
      const response = await api.delete(`/admin/clients/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteClient:", error);
      throw error;
    }
  },

  // =============================================
  // RENDEZ-VOUS (ADMIN)
  // =============================================
  getRendezVous: async (params = {}) => {
    try {
      const response = await api.get("/admin/rendezvous/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getRendezVous:", error);
      throw error;
    }
  },

  getRendezVousById: async (id) => {
    try {
      const response = await api.get(`/admin/rendezvous/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getRendezVousById:", error);
      throw error;
    }
  },

  updateRendezVous: async (id, data) => {
    try {
      const response = await api.patch(`/admin/rendezvous/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateRendezVous:", error);
      throw error;
    }
  },

  deleteRendezVous: async (id) => {
    try {
      const response = await api.delete(`/admin/rendezvous/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteRendezVous:", error);
      throw error;
    }
  },

  // =============================================
  // COMMANDES (ADMIN)
  // =============================================
  getCommandes: async (params = {}) => {
    try {
      const response = await api.get("/admin/commandes/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getCommandes:", error);
      throw error;
    }
  },

  getCommande: async (id) => {
    try {
      const response = await api.get(`/admin/commandes/${id}/`);
      return response.data;
    } catch (error) {
      logger.error(`❌ Erreur getCommande(${id}):`, error);
      throw error;
    }
  },

  getCommandeDetails: async (commandeId) => {
    try {
      const response = await api.get(`/admin/commandes/${commandeId}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getCommandeDetails:", error);
      throw error;
    }
  },

  updateCommande: async (id, data) => {
    try {
      const response = await api.patch(`/admin/commandes/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error(`❌ Erreur updateCommande(${id}):`, error);
      throw error;
    }
  },

  deleteCommande: async (id) => {
    try {
      const response = await api.delete(`/admin/commandes/${id}/`);
      return response.data;
    } catch (error) {
      logger.error(`❌ Erreur deleteCommande(${id}):`, error);
      throw error;
    }
  },

  // =============================================
  // INSCRIPTIONS RELOOKING (ADMIN)
  // =============================================
  getInscriptionsRelooking: async (params = {}) => {
    try {
      const response = await api.get("/admin/inscriptions-relooking/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getInscriptionsRelooking:", error);
      throw error;
    }
  },

  getInscriptionRelookingById: async (id) => {
    try {
      const response = await api.get(`/admin/inscriptions-relooking/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getInscriptionRelookingById:", error);
      throw error;
    }
  },

  updateInscriptionRelooking: async (id, data) => {
    try {
      const response = await api.patch(`/admin/inscriptions-relooking/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateInscriptionRelooking:", error);
      logger.error("📋 Réponse:", error.response?.data);
      throw error;
    }
  },

  deleteInscriptionRelooking: async (id) => {
    try {
      const response = await api.delete(`/admin/inscriptions-relooking/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteInscriptionRelooking:", error);
      throw error;
    }
  },

  // =============================================
  // FORFAITS
  // =============================================
  getForfaits: async (params = {}) => {
    const response = await api.get("/forfaits/", { params });
    return response.data;
  },

  createForfait: async (data) => {
    const response = await api.post("/forfaits/", data);
    return response.data;
  },

  updateForfait: async (id, data) => {
    const response = await api.put(`/forfaits/${id}/`, data);
    return response.data;
  },

  deleteForfait: async (id) => {
    const response = await api.delete(`/forfaits/${id}/`);
    return response.data;
  },

  // =============================================
  // RELOOKING FEMME
  // =============================================
  getRubriquesFemme: async (params = {}) => {
    const response = await api.get("/relooking-femme/", { params });
    return response.data;
  },

  createRubriqueFemme: async (data) => {
    const response = await api.post("/relooking-femme/", data);
    return response.data;
  },

  updateRubriqueFemme: async (id, data) => {
    const response = await api.put(`/relooking-femme/${id}/`, data);
    return response.data;
  },

  deleteRubriqueFemme: async (id) => {
    const response = await api.delete(`/relooking-femme/${id}/`);
    return response.data;
  },

  // =============================================
  // RELOOKING HOMME
  // =============================================
  getRubriquesHomme: async (params = {}) => {
    const response = await api.get("/relooking-homme/", { params });
    return response.data;
  },

  createRubriqueHomme: async (data) => {
    const response = await api.post("/relooking-homme/", data);
    return response.data;
  },

  updateRubriqueHomme: async (id, data) => {
    const response = await api.put(`/relooking-homme/${id}/`, data);
    return response.data;
  },

  deleteRubriqueHomme: async (id) => {
    const response = await api.delete(`/relooking-homme/${id}/`);
    return response.data;
  },

  // =============================================
  // ATELIERS
  // =============================================
  getAteliers: async (params = {}) => {
    const response = await api.get("/ateliers/", { params });
    return response.data;
  },

  createAtelier: async (data) => {
    const response = await api.post("/ateliers/", data);
    return response.data;
  },

  updateAtelier: async (id, data) => {
    const response = await api.put(`/ateliers/${id}/`, data);
    return response.data;
  },

  deleteAtelier: async (id) => {
    const response = await api.delete(`/ateliers/${id}/`);
    return response.data;
  },

  // =============================================
  // AVIS PRODUITS (ADMIN)
  // =============================================
  getAvisProduits: async (params = {}) => {
    try {
      const response = await api.get("/admin/avis-produits/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getAvisProduits:", error);
      throw error;
    }
  },

  approuverAvis: async (id, approuve = true) => {
    try {
      const response = await api.patch(`/admin/avis-produits/${id}/`, {
        est_approuve: approuve,
      });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur approuverAvis:", error);
      throw error;
    }
  },

  deleteAvis: async (id) => {
    try {
      const response = await api.delete(`/admin/avis-produits/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteAvis:", error);
      throw error;
    }
  },

  // =============================================
  // PROMOTIONS (ADMIN)
  // =============================================
  getPromotions: async (params = {}) => {
    try {
      const response = await api.get("/admin/promotions/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getPromotions:", error);
      throw error;
    }
  },

  createPromotion: async (data) => {
    try {
      const response = await api.post("/admin/promotions/", data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur createPromotion:", error);
      throw error;
    }
  },

  updatePromotion: async (id, data) => {
    try {
      const response = await api.put(`/admin/promotions/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updatePromotion:", error);
      throw error;
    }
  },

  deletePromotion: async (id) => {
    try {
      const response = await api.delete(`/admin/promotions/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deletePromotion:", error);
      throw error;
    }
  },

  // =============================================
  // WISHLISTS (ADMIN)
  // =============================================
  getWishlists: async (params = {}) => {
    try {
      const response = await api.get("/admin/wishlists/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getWishlists:", error);
      throw error;
    }
  },

  // =============================================
  // CONTACTS (ADMIN)
  // =============================================
  getContacts: async (params = {}) => {
    try {
      const response = await api.get("/admin/contacts/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getContacts:", error);
      throw error;
    }
  },

  updateContact: async (id, data) => {
    try {
      const response = await api.patch(`/admin/contacts/${id}/`, data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur updateContact:", error);
      throw error;
    }
  },

  deleteContact: async (id) => {
    try {
      const response = await api.delete(`/admin/contacts/${id}/`);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur deleteContact:", error);
      throw error;
    }
  },

  // =============================================
  // NOTIFICATIONS (ADMIN)
  // =============================================
  getNotifications: async (params = {}) => {
    try {
      const response = await api.get("/admin/notifications/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getNotifications:", error);
      throw error;
    }
  },

  createNotification: async (data) => {
    try {
      const response = await api.post("/admin/notifications/", data);
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur createNotification:", error);
      throw error;
    }
  },

  // =============================================
  // PANIERS (ADMIN)
  // =============================================
  getPaniers: async (params = {}) => {
    try {
      const response = await api.get("/admin/paniers/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getPaniers:", error);
      throw error;
    }
  },

  // =============================================
  // PARAMÈTRES / CONFIGURATION
  // =============================================
  getSiteSettings: async () => {
    const response = await api.get("/admin/site-settings/");
    return response.data;
  },

  updateSiteSettings: async (id, data) => {
    const response = await api.put(`/admin/site-settings/${id}/`, data);
    return response.data;
  },

  getMoyensPaiement: async (params = {}) => {
    const response = await api.get("/admin/moyens-paiement/", { params });
    return response.data;
  },

  createMoyenPaiement: async (data) => {
    const response = await api.post("/admin/moyens-paiement/", data);
    return response.data;
  },

  updateMoyenPaiement: async (id, data) => {
    const response = await api.put(`/admin/moyens-paiement/${id}/`, data);
    return response.data;
  },

  deleteMoyenPaiement: async (id) => {
    const response = await api.delete(`/admin/moyens-paiement/${id}/`);
    return response.data;
  },

  // =============================================
  // LOGS ADMIN
  // =============================================
  getLogs: async (params = {}) => {
    try {
      const response = await api.get("/admin/admin-logs/", { params });
      return response.data;
    } catch (error) {
      logger.error("❌ Erreur getLogs:", error);
      throw error;
    }
  },
};

export default adminService;