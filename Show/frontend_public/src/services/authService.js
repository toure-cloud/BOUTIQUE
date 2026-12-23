// frontend_public/src/services/authService.js
import api from './api';

export const authService = {
  clientRegister: async (data) => {
    const response = await api.post('/client/register/', data);
    const d = response.data || {};
    if (d.api_token) localStorage.setItem('client_api_token', d.api_token);
    return d;
  },

  clientLogin: async (email, password) => {
    const response = await api.post('/client/login/', { email, password });
    const data = response.data || {};

    // Le backend renvoie { success, client, api_token }
    const token = data.api_token || null;
    const client = data.client || null;

    if (token) localStorage.setItem('client_api_token', token);
    if (client && client.id) {
      localStorage.setItem('client_id', String(client.id));
      localStorage.setItem('client_data', JSON.stringify(client));
    }

    return {
      success: Boolean(data.success && token && client && client.id),
      api_token: token,
      client,
      error: !token
        ? "Le serveur n'a pas renvoyé de token."
        : !client
        ? 'Données client manquantes.'
        : null,
    };
  },

  getClient: async () => {
    const stored = localStorage.getItem('client_data');
    return stored ? JSON.parse(stored) : null;
  },

  logout: () => {
    localStorage.removeItem('client_api_token');
    localStorage.removeItem('client_data');
    localStorage.removeItem('client_id');
  },
};
