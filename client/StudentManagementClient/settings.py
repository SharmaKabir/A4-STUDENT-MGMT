"""
Settings for the client project (StudentManagementClient).

This project only serves HTML pages. It has NO database and NO models:
all data is loaded by JavaScript (Fetch API) from the backend REST API.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.environ.get(
    "CLIENT_SECRET_KEY", "dev-only-client-secret-key-change-me"
)
DEBUG = os.environ.get("CLIENT_DEBUG", "True") == "True"
ALLOWED_HOSTS = ["127.0.0.1", "localhost"]

# URL of the backend API. Change it with the API_BASE_URL environment variable.
API_BASE_URL = os.environ.get("API_BASE_URL", "http://127.0.0.1:8000/api")

INSTALLED_APPS = [
    "django.contrib.staticfiles",
    "portal",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "StudentManagementClient.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "portal.context_processors.api_settings",
            ],
        },
    },
]

WSGI_APPLICATION = "StudentManagementClient.wsgi.application"

# The client never connects to a database.
DATABASES = {}

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
