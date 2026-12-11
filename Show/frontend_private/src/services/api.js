// src/services/api.js
import axios from "axios";

/*
|--------------------------------------------------------------------------
| Configuration de l'API
|--------------------------------------------------------------------------
| .env.local :
| VITE_API_URL=http://127.0.0.1:8000
|
| Production :
| VITE_API_URL=https://api.exemple.com
|
| Ne mets pas /api à la fin de VITE_API_URL.
*/

const configuredBase = import.meta.env.VITE_API_URL?.trim();

if (import.meta.env.PROD && !configuredBase) {
  throw new Error(
    "VITE_API_URL est obligatoire dans la configuration de production."
  );
}

const API_BASE = configuredBase || "http://127.0.0.1:8000";

let parsedBaseUrl;

try {
  parsedBaseUrl = new URL(API_BASE);
} catch {
  throw new Error("VITE_API_URL contient une URL invalide.");
}

if (
  import.meta.env.PROD &&
  parsedBaseUrl.protocol !== "https:"
) {
  throw new Error(
    "L'API doit obligatoirement utiliser HTTPS en production."
  );
}

const API_URL = `${API_BASE.replace(/\/+$/, "")}/api`;

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";
const USER_KEY = "user";

const api = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  headers: {
    Accept: "application/json",
  },
});

/*
|--------------------------------------------------------------------------
| Gestion locale de la session
|--------------------------------------------------------------------------
*/

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens({ access, refresh }) {
  if (access) {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
  }

  /*
   * Avec ROTATE_REFRESH_TOKENS=True, Django peut renvoyer
   * un nouveau refresh token. Il faut absolument le remplacer.
   */
  if (refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
}

export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/*
|--------------------------------------------------------------------------
| Déconnexion coordonnée entre plusieurs onglets
|--------------------------------------------------------------------------
*/

const LOGOUT_EVENT = "app:logout";

export function notifyLogout() {
  try {
    window.dispatchEvent(new Event(LOGOUT_EVENT));
  } catch {
    // Aucun traitement nécessaire si l'événement ne peut pas être émis.
  }
}

export function logoutLocally({ redirect = true } = {}) {
  clearSession();
  notifyLogout();

  if (redirect && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

/*
|--------------------------------------------------------------------------
| Renouvellement partagé
|--------------------------------------------------------------------------
| Une seule requête de refresh est autorisée à la fois dans cet onglet.
*/

let refreshPromise = null;

function isAuthEndpoint(url = "") {
  const normalizedUrl = String(url);

  return (
    normalizedUrl.includes("/token/") ||
    normalizedUrl.includes("/token/refresh/")
  );
}

function isRefreshFailure(error) {
  const status = error?.response?.status;

  /*
   * 400/401/403 signifient généralement que le refresh token
   * est invalide, expiré ou blacklisté.
   */
  return status === 400 || status === 401 || status === 403;
}

async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    throw new Error("Aucun refresh token disponible.");
  }

  refreshPromise = axios
    .post(
      `${API_URL}/token/refresh/`,
      { refresh: refreshToken },
      {
        timeout: 15_000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      }
    )
    .then((response) => {
      const { access, refresh } = response.data || {};

      if (!access) {
        throw new Error(
          "Le serveur n'a pas renvoyé de nouveau access token."
        );
      }

      setTokens({ access, refresh });

      return access;
    })
    .catch((error) => {
      if (isRefreshFailure(error)) {
        logoutLocally();
      }

      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

/*
|--------------------------------------------------------------------------
| Intercepteur de requête
|--------------------------------------------------------------------------
*/

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/*
|--------------------------------------------------------------------------
| Intercepteur de réponse
|--------------------------------------------------------------------------
*/

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;

    /*
     * Erreur sans configuration Axios.
     */
    if (!originalRequest) {
      return Promise.reject(error);
    }

    /*
     * Ne jamais tenter un refresh sur les endpoints de connexion
     * ou de renouvellement eux-mêmes.
     */
    if (isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(error);
    }

    /*
     * Ne traiter que les 401, une seule fois par requête.
     */
    if (status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const currentRefreshToken = getRefreshToken();

    if (!currentRefreshToken) {
      logoutLocally();
      return Promise.reject(error);
    }

    try {
      const accessToken = await refreshAccessToken();

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      /*
       * Une erreur réseau ou 5xx ne doit pas être transformée
       * silencieusement en erreur de connexion.
       *
       * Les erreurs 400/401/403 sont déjà traitées par
       * refreshAccessToken().
       */
      return Promise.reject(refreshError);
    }
  }
);

export default api;
