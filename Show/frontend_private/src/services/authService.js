// src/services/authService.js

import api, {
  clearSession,
  getRefreshToken,
  logoutLocally,
  setTokens,
} from "./api";

function validateCredentials(credentials) {
  if (!credentials || typeof credentials !== "object") {
    throw new TypeError("Les identifiants sont obligatoires.");
  }
}

function validateIdentifier(id) {
  if (
    id === null ||
    id === undefined ||
    id === "" ||
    !/^[1-9]\d*$/.test(String(id))
  ) {
    throw new TypeError("Identifiant invalide.");
  }

  return String(id);
}

export const authService = {
  /*
  |--------------------------------------------------------------------------
  | Connexion
  |--------------------------------------------------------------------------
  */

  login: async (credentials) => {
    validateCredentials(credentials);

    const response = await api.post("/token/", credentials);

    const { access, refresh } = response.data || {};

    if (!access || !refresh) {
      throw new Error(
        "La réponse de connexion ne contient pas les tokens attendus."
      );
    }

    setTokens({ access, refresh });

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | Renouvellement manuel
  |--------------------------------------------------------------------------
  */

  refreshToken: async (refresh = getRefreshToken()) => {
    if (!refresh) {
      throw new Error("Aucun refresh token disponible.");
    }

    /*
     * L'endpoint est exclu de l'intercepteur de refresh
     * dans api.js, donc un 401 ne provoquera pas de boucle.
     */
    const response = await api.post("/token/refresh/", {
      refresh,
    });

    const { access, refresh: rotatedRefresh } = response.data || {};

    if (!access) {
      throw new Error(
        "La réponse de renouvellement ne contient pas d'access token."
      );
    }

    setTokens({
      access,
      refresh: rotatedRefresh,
    });

    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | Profil connecté
  |--------------------------------------------------------------------------
  */

  getProfile: async () => {
    const response = await api.get("/me/");
    return response.data;
  },

  /*
  |--------------------------------------------------------------------------
  | Déconnexion
  |--------------------------------------------------------------------------
  */

  logout: async () => {
    /*
     * Cette version effectue une déconnexion locale.
     *
     * Si ton backend possède un endpoint de blacklist, par exemple :
     * POST /api/token/blacklist/
     *
     * il faudra l'appeler avant clearSession().
     */
    try {
      const refresh = getRefreshToken();

      if (refresh) {
        /*
         * Ne décommente ce bloc que si cet endpoint existe réellement
         * dans ton backend.
         *
         * await api.post("/token/blacklist/", { refresh });
         */
      }
    } finally {
      clearSession();
      logoutLocally();
    }
  },

  /*
  |--------------------------------------------------------------------------
  | Session locale
  |--------------------------------------------------------------------------
  */

  isAuthenticated: () => {
    return Boolean(localStorage.getItem("access_token"));
  },

  getStoredUser: () => {
    const rawUser = localStorage.getItem("user");

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser);
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  },

  setStoredUser: (user) => {
    if (!user || typeof user !== "object") {
      throw new TypeError("Utilisateur invalide.");
    }

    localStorage.setItem("user", JSON.stringify(user));
  },

  clearLocalSession: () => {
    clearSession();
  },

  validateIdentifier,
};

export default authService;
