// frontend_public/src/services/paiementService.js
import api from './api';
import { logger } from '../lib/logger';

export const paiementService = {
  // ─── Moyens de paiement ─────────────────────────────────────
  getMoyensPaiement: async () => {
    try {
      const response = await api.get('/moyens-paiement/');
      const data = response.data;
      return Array.isArray(data) ? data : data.results || [];
    } catch (error) {
      logger.warn('Erreur getMoyensPaiement');
      throw error;
    }
  },

  // ─── Initier un paiement CinetPay ───────────────────────────
  /**
   * @param {Object} data
   * @param {number} data.montant
   * @param {string} data.description
   * @param {string} data.objet_type    "FORMATION" | "COMMANDE" | "EVENEMENT"
   * @param {number} data.objet_id
   * @param {number} data.moyen_paiement
   * @param {Object} data.client        { nom, prenom, email, telephone }
   * @returns {Promise<{reference: string, payment_url: string, payment_token: string}>}
   */
  initierPaiement: async (data) => {
    try {
      const response = await api.post('/paiement/initier/', data);
      return response.data;
    } catch (error) {
      logger.warn('Erreur initierPaiement, status:', error.response?.status);
      throw error;
    }
  },

  // ─── Vérifier statut transaction ────────────────────────────
  verifierStatut: async (reference) => {
    try {
      const response = await api.get(`/paiement/statut/${reference}/`);
      return response.data;
    } catch (error) {
      logger.warn('Erreur verifierStatut');
      throw error;
    }
  },

  // ─── Anciens endpoints (conservés au cas où) ────────────────
  genererQRCode: async (montant, moyenPaiementId) => {
    try {
      const response = await api.post('/paiements/generer-qr/', {
        montant,
        moyen_paiement: moyenPaiementId,
      });
      return response.data;
    } catch (error) {
      logger.warn('Erreur generation QR code, status:', error.response?.status);
      throw error;
    }
  },

  paiementCarte: async (data) => {
    try {
      const response = await api.post('/paiements/carte/', data);
      return response.data;
    } catch (error) {
      logger.warn('Erreur paiement carte, status:', error.response?.status);
      throw error;
    }
  },

  verifierStatutPaiement: async (reference) => {
    try {
      const response = await api.get(`/paiement/statut/${reference}/`);
      return response.data;
    } catch (error) {
      logger.warn('Erreur verification statut');
      throw error;
    }
  },
};

export default paiementService;