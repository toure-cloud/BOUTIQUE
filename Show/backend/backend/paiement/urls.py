from django.urls import path
from . import views

urlpatterns = [
    path("initier/", views.initier_paiement, name="paiement-initier"),
    path("webhook/cinetpay/", views.webhook_cinetpay, name="paiement-webhook-cinetpay"),
    path("statut/<str:reference>/", views.statut_paiement, name="paiement-statut"),
]