# backend/settings.py
import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv
import pymysql
from django.db.backends.base.base import BaseDatabaseWrapper

# =============================================================================
# 1. PyMySQL + contournement du check de version
# =============================================================================
pymysql.install_as_MySQLdb()

_original_check = BaseDatabaseWrapper.check_database_version_supported

def _skip_check_version(self):
     try:
        _original_check(self)
     except Exception:
        pass

BaseDatabaseWrapper.check_database_version_supported = _skip_check_version

    # =============================================================================
    # 2. Chargement .env
    # =============================================================================
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / '.env', override=True)

    # =============================================================================
    # 3. SÉCURITÉ DE BASE
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY')
if not SECRET_KEY:
        raise ValueError("La variable DJANGO_SECRET_KEY est manquante dans le fichier .env")

DEBUG = os.environ.get('DJANGO_DEBUG', 'False').strip().lower() == 'true'

ALLOWED_HOSTS = [
        h.strip()
        for h in os.environ.get(
            'DJANGO_ALLOWED_HOSTS',
            'localhost,127.0.0.1,0.0.0.0'
        ).split(',')
        if h.strip()
    ]

    # =============================================================================
    # 4. APPLICATIONS
    # =============================================================================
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

    # =============================================================================
    # 5. MIDDLEWARE
    # =============================================================================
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

    # =============================================================================
    # 6. BASE DE DONNÉES
    # =============================================================================
DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.mysql',
            'NAME': os.environ.get('DB_NAME', 'mon_projet'),
            'USER': os.environ.get('DB_USER', 'django_user'),
            'PASSWORD': os.environ.get('DB_PASSWORD'),
            'HOST': os.environ.get('DB_HOST', '127.0.0.1'),
            'PORT': os.environ.get('DB_PORT', '3306'),
            'OPTIONS': {
                'charset': 'utf8mb4',
                'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
            },
        }
    }

    # =============================================================================
    # 7. VALIDATEURS DE MOT DE PASSE
    # =============================================================================
AUTH_PASSWORD_VALIDATORS = [
        {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
        {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS': {'min_length': 10}},
        {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
        {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
    ]

    # =============================================================================
    # 8. I18N
    # =============================================================================
LANGUAGE_CODE = 'fr-fr'
TIME_ZONE = 'Africa/Abidjan'
USE_I18N = True
USE_TZ = True

    # =============================================================================
    # 9. STATIQUES / MEDIA
    # =============================================================================
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

    # =============================================================================
    # 10. CORS & CSRF
    # =============================================================================
CORS_ALLOWED_ORIGINS = [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://localhost:5174',
        'https://3q1jxg38-3000.uks1.devtunnels.ms',
        'https://3q1jxg38-5174.uks1.devtunnels.ms',
    ]
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_HEADERS = [
        'accept', 'accept-encoding', 'authorization', 'content-type',
        'dnt', 'origin', 'user-agent', 'x-csrftoken', 'x-requested-with',
        'x-client-token',
    ]

CSRF_TRUSTED_ORIGINS = [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://localhost:5174',
        'https://3q1jxg38-3000.uks1.devtunnels.ms',
        'https://3q1jxg38-5174.uks1.devtunnels.ms',
    ]

    # =============================================================================
    # 11. DRF & JWT
    # =============================================================================
ACCESS_LIFETIME = timedelta(days=1) if DEBUG else timedelta(minutes=30)
REFRESH_LIFETIME = timedelta(days=7)

REST_FRAMEWORK = {
        'DEFAULT_AUTHENTICATION_CLASSES': [
            'rest_framework_simplejwt.authentication.JWTAuthentication',
        ],
        'DEFAULT_PERMISSION_CLASSES': [
            'rest_framework.permissions.IsAuthenticatedOrReadOnly',
        ],
        'DEFAULT_PAGINATION_CLASS': 'api.pagination.StandardPagination',
        'PAGE_SIZE': 12,
        'DEFAULT_THROTTLE_CLASSES': [
            'rest_framework.throttling.AnonRateThrottle',
            'rest_framework.throttling.UserRateThrottle',
        ],
        'DEFAULT_THROTTLE_RATES': {
            'anon': '60/min',
            'user': '500/min',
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
        'AUTH_HEADER_TYPES': ('Bearer',),
        'USER_ID_FIELD': 'id',
        'USER_ID_CLAIM': 'user_id',
        'AUTH_TOKEN_CLASSES': ('rest_framework_simplejwt.tokens.AccessToken',),
        'TOKEN_TYPE_CLAIM': 'token_type',
    }

    # =============================================================================
    # 12. Sécurité cookies / headers
    # =============================================================================
X_FRAME_OPTIONS = 'DENY'
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True

SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_AGE = 60 * 60 * 8
SESSION_EXPIRE_AT_BROWSER_CLOSE = True
SESSION_SAVE_EVERY_REQUEST = True

CSRF_COOKIE_HTTPONLY = True
CSRF_COOKIE_SAMESITE = 'Lax'

    # =============================================================================
    # 13. Sécurité prod
    # =============================================================================
if not DEBUG:
        SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
        SECURE_SSL_REDIRECT = True
        SESSION_COOKIE_SECURE = True
        CSRF_COOKIE_SECURE = True
        SECURE_HSTS_SECONDS = 31536000
        SECURE_HSTS_INCLUDE_SUBDOMAINS = True
        SECURE_HSTS_PRELOAD = True
