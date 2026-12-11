// frontend_private/src/context/AuthContext.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { logger } from '../lib/logger';
import api from '../services/api'; // ✅ IMPORTANT : Utiliser votre instance Axios au lieu de fetch

// =============================================
// ✅ CLÉS DE STOCKAGE
// =============================================
const STORAGE_KEYS = {
  ACCESS: 'access_token',
  REFRESH: 'refresh_token',
  CLIENT_TOKEN: 'client_api_token',
  CLIENT_ID: 'client_id',
  CLIENT_DATA: 'client_data',
};

// =============================================
// ✅ HELPERS DE STOCKAGE
// =============================================
const storage = {
  get: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
  set: (key, value) => { try { localStorage.setItem(key, value); } catch {} },
  remove: (key) => { try { localStorage.removeItem(key); } catch {} },
  clearAll: () => { Object.values(STORAGE_KEYS).forEach((k) => storage.remove(k)); },
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(() => storage.get(STORAGE_KEYS.ACCESS));
  const [refreshToken, setRefreshToken] = useState(() => storage.get(STORAGE_KEYS.REFRESH));

  const [client, setClient] = useState(() => {
    const raw = storage.get(STORAGE_KEYS.CLIENT_DATA);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  });
  const [clientToken, setClientToken] = useState(() => storage.get(STORAGE_KEYS.CLIENT_TOKEN));

  const saveTokens = useCallback((access, refresh) => {
    storage.set(STORAGE_KEYS.ACCESS, access);
    storage.set(STORAGE_KEYS.REFRESH, refresh);
    setAccessToken(access);
    setRefreshToken(refresh);
  }, []);

  const clearAdminAuth = useCallback(() => {
    storage.remove(STORAGE_KEYS.ACCESS);
    storage.remove(STORAGE_KEYS.REFRESH);
    storage.remove('otp_token');
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  }, []);

  const saveClientAuth = useCallback((clientData, token) => {
    storage.set(STORAGE_KEYS.CLIENT_TOKEN, token);
    storage.set(STORAGE_KEYS.CLIENT_ID, String(clientData.id));
    storage.set(STORAGE_KEYS.CLIENT_DATA, JSON.stringify(clientData));
    setClient(clientData);
    setClientToken(token);
  }, []);

  const clearClientAuth = useCallback(() => {
    storage.remove(STORAGE_KEYS.CLIENT_TOKEN);
    storage.remove(STORAGE_KEYS.CLIENT_ID);
    storage.remove(STORAGE_KEYS.CLIENT_DATA);
    setClient(null);
    setClientToken(null);
  }, []);

  const clearAuth = useCallback(() => {
    clearAdminAuth();
    clearClientAuth();
  }, [clearAdminAuth, clearClientAuth]);

  // ✅ Utilisation d'Axios (api) ici pour bénéficier de l'intercepteur
  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await api.get('/me/'); // Axios ajoute le token automatiquement
      setUser(res.data);
      return res.data;
    } catch (err) {
      logger.error('Erreur fetchCurrentUser', err);
      clearAdminAuth();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearAdminAuth]);

  const login = useCallback(async (usernameOrEmail, password) => {
    try {
      logger.info('Tentative de login admin…'); // Utilisation de logger.info
      
      const res = await api.post('/token/', { username: usernameOrEmail, password });
      const { access, refresh, user: userData } = res.data;

      if (!access || !refresh) {
        return { success: false, error: 'Tokens manquants dans la réponse.' };
      }

      saveTokens(access, refresh);

      if (userData) {
        setUser(userData);
      } else {
        await fetchCurrentUser();
      }

      logger.info('Login admin réussi.');
      return { success: true };
    } catch (err) {
      logger.error('Erreur login admin', err);
      return {
        success: false,
        error: err.response?.data?.detail || 'Erreur de connexion',
      };
    }
  }, [fetchCurrentUser, saveTokens]);

  const clientLogin = useCallback(async (email, password) => {
    try {
      logger.info('Tentative de login client…');
      const res = await api.post('/client/login/', { email, password });
      const data = res.data;

      if (!data.success || !data.api_token || !data.client) {
        return { success: false, error: 'Réponse client invalide.' };
      }

      saveClientAuth(data.client, data.api_token);
      return { success: true, client: data.client };
    } catch (err) {
      logger.error('Erreur login client', err);
      return { success: false, error: err.response?.data?.error || 'Erreur de connexion' };
    }
  }, [saveClientAuth]);

  const logout = useCallback(() => {
    logger.info('Déconnexion admin.');
    clearAuth();
  }, [clearAuth]);

  const clientLogout = useCallback(() => {
    logger.info('Déconnexion client.');
    clearClientAuth();
  }, [clearClientAuth]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const value = useMemo(
    () => ({
      user, loading, isAuthenticated: !!user,
      isAdmin: !!(user?.is_staff || user?.is_superuser),
      accessToken, refreshToken, login, logout, fetchCurrentUser,
      client, clientToken, isClientAuthenticated: !!client && !!clientToken,
      clientLogin, clientLogout, clearAuth,
    }),
    [user, loading, accessToken, refreshToken, login, logout, fetchCurrentUser, client, clientToken, clientLogin, clientLogout, clearAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé à l'intérieur de AuthProvider");
  return context;
};

export default AuthContext;