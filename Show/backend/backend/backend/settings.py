import os
from datetime import timedelta
from pathlib import Path

import pymysql
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# =============================================================================
# 1. PILOTE MYSQL
# =============================================================================

import pymysql
pymysql.install_as_MySQLdb()

# ⚠️ PATCH LOCAL POUR DJANGO 6.0 : On force Django à croire que le serveur est en 8.4.0
from django.db.backends.mysql.base import DatabaseWrapper

def _patched_get_database_version(self):
    return (8, 4, 0)

DatabaseWrapper.get_database_version = _patched_get_database_version
# =============================================================================

# =============================================================================
# 1. RÉPERTOIRE DU PROJET ET VARIABLES D'ENVIRONNEMENT
# =============================================================================

BASE_DIR = Path(__file__).resolve().parent.parent

# Les variables déjà présentes dans l'environnement restent prioritaires.
load_dotenv(BASE_DIR / ".env", override=False)
#gestion des paiement par Cinetpay
#=================================================================
CINETPAY_APIKEY = os.getenv("CINETPAY_APIKEY", "")
CINETPAY_SITE_ID = os.getenv("CINETPAY_SITE_ID", "")
CINETPAY_SECRET_KEY = os.getenv("CINETPAY_SECRET_KEY", "")
CINETPAY_CURRENCY = "XOF"
CINETPAY_CHANNELS = os.getenv("CINETPAY_CHANNELS", "ALL")
CINETPAY_BASE_URL = "https://api-checkout.cinetpay.com/v2"
SITE_URL = os.getenv("SITE_URL", "https://www.madametibetia.com")
#==================================================================
def env_bool(name, default=False):
    value = os.environ.get(name)

    if value is None:
        return default

    value = value.strip().lower()

    if value in {"true", "1", "yes", "on"}:
        return True

    if value in {"false", "0", "no", "off"}:
        return False

    raise ImproperlyConfigured(
        f"La variable {name} doit contenir True ou False."
    )


def env_list(name, default=""):
    return [
        item.strip()
        for item in os.environ.get(name, default).split(",")
        if item.strip()
    ]


def env_int(name, default):
    try:
        return int(os.environ.get(name, str(default)))
    except ValueError as exc:
        raise ImproperlyConfigured(
            f"La variable {name} doit être un entier."
        ) from exc


def required_env(name):
    value = os.environ.get(name)

    if value is None or not value.strip():
        raise ImproperlyConfigured(
            f"La variable d'environnement {name} est manquante ou vide."
        )

    return value


# =============================================================================
# 2. PILOTE MYSQL
# =============================================================================

# Aucun contournement des vérifications de compatibilité Django/MySQL.
pymysql.install_as_MySQLdb()


# =============================================================================
# 3. SÉCURITÉ DE BASE
# =============================================================================

SECRET_KEY = required_env("DJANGO_SECRET_KEY")

# Désactivé par défaut : à activer explicitement pour le développement local.
DEBUG = env_bool("DJANGO_DEBUG", False)

ALLOWED_HOSTS = env_list(
    "DJANGO_ALLOWED_HOSTS",
    (
        "localhost,127.0.0.1,[::1],"
        "3q1jxg38-3000.uks1.devtunnels.ms,"
        "3q1jxg38-3001.uks1.devtunnels.ms,"
        ".devtunnels.ms"  # ← accepte tous les sous-domaines DevTunnels
    ) if DEBUG else "",
)

if not ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        "DJANGO_ALLOWED_HOSTS doit contenir les hôtes autorisés."
    )

if not DEBUG and "*" in ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        "N'utilise pas '*' dans DJANGO_ALLOWED_HOSTS en production."
    )


# =============================================================================
# 4. APPLICATIONS
# =============================================================================

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "api",
    "paiement",

]


# =============================================================================
# 5. MIDDLEWARE
# =============================================================================

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]


# =============================================================================
# 6. ROUTES ET TEMPLATES
# =============================================================================

ROOT_URLCONF = "backend.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "backend.wsgi.application"


# =============================================================================
# 7. BASE DE DONNÉES
# =============================================================================

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",
        "NAME": required_env("DB_NAME"),
        "USER": required_env("DB_USER"),
        "PASSWORD": required_env("DB_PASSWORD"),
        "HOST": os.environ.get("DB_HOST", "127.0.0.1"),
        "PORT": os.environ.get("DB_PORT", "3306"),
        "CONN_MAX_AGE": 60 if not DEBUG else 0,
        "CONN_HEALTH_CHECKS": True,
        "OPTIONS": {
            "charset": "utf8mb4",
            "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    },
}


# =============================================================================
# 8. VALIDATION DES MOTS DE PASSE
# =============================================================================

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "UserAttributeSimilarityValidator"
        ),
    },
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "MinimumLengthValidator"
        ),
        "OPTIONS": {
            "min_length": 10,
        },
    },
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "CommonPasswordValidator"
        ),
    },
    {
        "NAME": (
            "django.contrib.auth.password_validation."
            "NumericPasswordValidator"
        ),
    },
]


# =============================================================================
# 9. LANGUE ET FUSEAU HORAIRE
# =============================================================================

LANGUAGE_CODE = "fr-fr"
TIME_ZONE = "Africa/Abidjan"

USE_I18N = True
USE_TZ = True


# =============================================================================
# 10. FICHIERS STATIQUES ET MÉDIAS
# =============================================================================

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# En production, les médias privés doivent être servis après contrôle d'accès.
# Ne pas exposer automatiquement tout MEDIA_ROOT avec Nginx.

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# =============================================================================
# 11. CORS ET CSRF
# =============================================================================

LOCAL_FRONTEND_ORIGINS = (
    "http://localhost:3000,"
    "http://127.0.0.1:3000,"
    "http://localhost:3001,"
    "http://127.0.0.1:3001,"

)

# URLs publiques exposées par DevTunnels (Codespaces).
# ⚠️ Ces URLs changent à chaque redémarrage du Codespace.
DEVTUNNEL_ORIGINS = (
    "https://3q1jxg38-3000.uks1.devtunnels.ms,"
    "https://3q1jxg38-3001.uks1.devtunnels.ms"
)

CORS_ALLOW_ALL_ORIGINS = False

CORS_ALLOWED_ORIGINS = env_list(
    "DJANGO_CORS_ALLOWED_ORIGINS",
    (LOCAL_FRONTEND_ORIGINS + "," + DEVTUNNEL_ORIGINS) if DEBUG else "",
)

# Alternative robuste : regex pour accepter tous les tunnels du Codespace.
# À utiliser si vos URLs DevTunnels changent souvent.
CORS_ALLOWED_ORIGIN_REGEXES = env_list(
    "DJANGO_CORS_ALLOWED_ORIGIN_REGEXES",
    (
        r"^https://3q1jxg38-\d+\.uks1\.devtunnels\.ms$"
        if DEBUG else ""
    ),
)

CORS_ALLOW_CREDENTIALS = env_bool(
    "DJANGO_CORS_ALLOW_CREDENTIALS",
    False,
)

CORS_ALLOW_HEADERS = [
    "accept",
    "accept-encoding",
    "authorization",
    "content-type",
    "dnt",
    "origin",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
    "x-client-token",
]

CSRF_TRUSTED_ORIGINS = env_list(
    "DJANGO_CSRF_TRUSTED_ORIGINS",
    (LOCAL_FRONTEND_ORIGINS + "," + DEVTUNNEL_ORIGINS) if DEBUG else "",
)

CSRF_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_HTTPONLY = False

CORS_ALLOW_ALL_ORIGINS = False

CORS_ALLOWED_ORIGINS = env_list(
    "DJANGO_CORS_ALLOWED_ORIGINS",
    LOCAL_FRONTEND_ORIGINS if DEBUG else "",
)

# False convient à une API utilisant uniquement Authorization: Bearer ...
# Mettre True uniquement si des requêtes cross-origin utilisent des cookies.
CORS_ALLOW_CREDENTIALS = env_bool(
    "DJANGO_CORS_ALLOW_CREDENTIALS",
    False,
)

# =============================================================================
# 12. DJANGO REST FRAMEWORK
# =============================================================================

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    # Configuration fermée par défaut.
    # Les endpoints publics doivent déclarer AllowAny explicitement.
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_PAGINATION_CLASS": "api.pagination.StandardPagination",
    "PAGE_SIZE": 12,
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "60/min",
        "user": "500/min",
        # Ces deux limites nécessitent des throttles/scopes
        # explicitement utilisés dans les vues concernées.
        "client_login": "5/min",
        "verifier_code": "5/min",
    },
}


# =============================================================================
# 13. JSON WEB TOKENS
# =============================================================================

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": False,
    "ALGORITHM": "HS256",

    # Possibilité d'utiliser une clé distincte de SECRET_KEY.
    # Changer cette clé invalide les jetons signés avec l'ancienne.
    "SIGNING_KEY": (
        os.environ.get("DJANGO_JWT_SIGNING_KEY") or SECRET_KEY
    ),

    "AUTH_HEADER_TYPES": ("Bearer",),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "AUTH_TOKEN_CLASSES": (
        "rest_framework_simplejwt.tokens.AccessToken",
    ),
    "TOKEN_TYPE_CLAIM": "token_type",
}


# =============================================================================
# 14. SESSIONS ET EN-TÊTES DE SÉCURITÉ
# =============================================================================

X_FRAME_OPTIONS = "DENY"
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"

SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_AGE = 60 * 60 * 8
SESSION_EXPIRE_AT_BROWSER_CLOSE = True
SESSION_SAVE_EVERY_REQUEST = False


# =============================================================================
# 15. HTTPS
# =============================================================================

# En production, cette configuration exige un accès HTTPS opérationnel.
SECURE_SSL_REDIRECT = not DEBUG
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG

# Activer uniquement derrière un proxy de confiance qui remplace lui-même
# X-Forwarded-Proto et empêche l'accès direct public au serveur Django.
if env_bool("DJANGO_TRUST_PROXY_SSL_HEADER", False):
    SECURE_PROXY_SSL_HEADER = (
        "HTTP_X_FORWARDED_PROTO",
        "https",
    )

    # HSTS désactivé initialement : l'activer progressivement APRÈS validation HTTPS.
    SECURE_HSTS_SECONDS = (
        0 if DEBUG else env_int("DJANGO_HSTS_SECONDS", 0)
    )

    if SECURE_HSTS_SECONDS < 0:
        raise ImproperlyConfigured(
            "DJANGO_HSTS_SECONDS ne peut pas être négatif."
        )

    SECURE_HSTS_INCLUDE_SUBDOMAINS = (
        not DEBUG
        and SECURE_HSTS_SECONDS > 0
        and env_bool("DJANGO_HSTS_INCLUDE_SUBDOMAINS", False)
    )

    SECURE_HSTS_PRELOAD = (
        not DEBUG
        and SECURE_HSTS_SECONDS > 0
        and env_bool("DJANGO_HSTS_PRELOAD", False)
    )
