# backend/settings.py
import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv
import pymysql
from django.db.backends.base.base import BaseDatabaseWrapper

# 1. Activation standard de PyMySQL
pymysql.install_as_MySQLdb()

# 2. On intercepte et neutralise la validation de version de Django
original_check_version = BaseDatabaseWrapper.check_database_version_supported

def skip_check_version(self):
    try:
        original_check_version(self)
    except Exception:
        # Si Django râle sur la version, on ignore l'erreur en silence
        pass

BaseDatabaseWrapper.check_database_version_supported = skip_check_version


# Charge le fichier .env
load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

# =============================================
# ✅ SÉCURITÉ
# =============================================
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY')
if not SECRET_KEY:
    raise ValueError("La variable DJANGO_SECRET_KEY est manquante dans le fichier .env")

DEBUG = os.environ.get('DJANGO_DEBUG', 'True') == 'True'

ALLOWED_HOSTS = [
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
    # ⬇️ Ajoutez ici quand vous générez un tunnel VS Code :
        # 'xxxx-8000.devtunnels.ms',
    ]

# =============================================
# ✅ APPLICATIONS
# =============================================
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'

# =============================================
# ✅ BASE DE DONNÉES
# =============================================
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'mon_projet',
        'USER': 'django_user',
        'PASSWORD': 'Django@2026Secure!',      # ← le mot de passe que tu as mis
        'HOST': '127.0.0.1',
        'PORT': '3306',
        'OPTIONS': {
            'charset': 'utf8mb4',
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    }
}

# =============================================
# ✅ MOTS DE PASSE
# =============================================
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# =============================================
# ✅ INTERNATIONALISATION
# =============================================
LANGUAGE_CODE = 'fr-fr'
TIME_ZONE = 'Africa/Abidjan'
USE_I18N = True
USE_TZ = True

# =============================================
# ✅ FICHIERS STATIQUES ET MEDIA
# =============================================
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# =============================================
# ✅ CORS (Frontend React)
# =============================================
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
    'http://localhost:5174',
    # ⬇️ Ajoutez les URLs devtunnels.ms quand vous partagez :
        # 'https://xxxx-3000.devtunnels.ms',
        # 'https://xxxx-3001.devtunnels.ms',
        'https://3q1jxg38-3000.uks1.devtunnels.ms','https://3q1jxg38-5174.uks1.devtunnels.ms'
    ]
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_HEADERS = [
    'accept', 'accept-encoding', 'authorization', 'content-type',
    'dnt', 'origin', 'user-agent', 'x-csrftoken', 'x-requested-with','x-client-token',
]

CSRF_TRUSTED_ORIGINS = [
    'http://localhost:3000',
    'http://localhost:5174',
    'https://3q1jxg38-3000.uks1.devtunnels.ms',  'https://3q1jxg38-5174.uks1.devtunnels.ms'
]

# =============================================
# ✅ REST FRAMEWORK & JWT
# =============================================
ACCESS_LIFETIME = timedelta(days=1) if DEBUG else timedelta(minutes=30)
REFRESH_LIFETIME = timedelta(days=7)

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    # Lecture publique, écriture protégée par défaut
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_PAGINATION_CLASS': 'api.pagination.StandardPagination',
    'PAGE_SIZE': 12,
    # Throttling anti brute force
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/min',
        'user': '1000/min',
        'client_login': '5/min',
        'verifier_code': '5/min',
    },
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': ACCESS_LIFETIME,
    'REFRESH_TOKEN_LIFETIME': REFRESH_LIFETIME,
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
    'TOKEN_TYPE_CLAIM': 'token_type',
}

# =============================================
# ✅ SÉCURITÉ EN PRODUCTION
# =============================================
if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_SSL_REDIRECT = True