from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ActualiteViewSet,
    AdminInscriptionRelookingViewSet,
    AdminLogViewSet,
    AvisProduitViewSet,
    ClientLoginView,
    ClientRegisterView,
    ClientViewSet,
    CoachViewSet,
    CodeAccesFormationViewSet,
    CommandeDepuisPanierView,
    CommandeViewSet,
    ContactMessageViewSet,
    CustomTokenObtainView,
    CustomTokenRefreshView,
    DashboardStatsView,
    EvenementViewSet,
    FAQViewSet,
    ForfaitViewSet,
    FormationEnLigneViewSet,
    InscriptionFormationViewSet,
    InscriptionRelookingView,
    MeView,
    MoyenPaiementViewSet,
    NotificationViewSet,
    PaiementViewSet,
    PanierView,
    PanierViewSet,
    ParticipationEvenementViewSet,
    ProduitViewSet,
    PromotionViewSet,
    RegisterView,
    RendezVousViewSet,
    RequestOTPView,
    RubriqueAtelierViewSet,
    RubriqueRelookingFemmeViewSet,
    RubriqueRelookingHommeViewSet,
    SiteSettingsViewSet,
    TransactionPaiementViewSet,
    VerifyOTPView,
    WishlistViewSet,
    moyens_paiement_publics,
)

router = DefaultRouter()


# ============================================================================
# ROUTES PUBLIQUES EN LECTURE
# ============================================================================

router.register(
    r"formations",
    FormationEnLigneViewSet,
    basename="formations",
)

router.register(
    r"evenements",
    EvenementViewSet,
    basename="evenements",
)

router.register(
    r"produits",
    ProduitViewSet,
    basename="produits",
)

router.register(
    r"forfaits",
    ForfaitViewSet,
    basename="forfaits",
)

router.register(
    r"relooking-femme",
    RubriqueRelookingFemmeViewSet,
    basename="relooking-femme",
)

router.register(
    r"relooking-homme",
    RubriqueRelookingHommeViewSet,
    basename="relooking-homme",
)

router.register(
    r"ateliers",
    RubriqueAtelierViewSet,
    basename="ateliers",
)

router.register(
    r"coach",
    CoachViewSet,
    basename="coach",
)

router.register(
    r"actualites",
    ActualiteViewSet,
    basename="actualites",
)

router.register(
    r"faq",
    FAQViewSet,
    basename="faq",
)

router.register(
    r"moyens-paiement",
    MoyenPaiementViewSet,
    basename="moyens-paiement",
)

# ✅ AJOUT DE LA ROUTE PUBLIQUE POUR LES INSCRIPTIONS (POST)
# Cela permet au frontend de faire un POST sur /api/inscriptions-formation/
router.register(
    r"inscriptions-formation",
    InscriptionFormationViewSet,
    basename="inscriptions-formation",
)

# ✅ AJOUT DE LA ROUTE PUBLIQUE POUR LES COMMANDES CLIENT
# Le ViewSet filtre automatiquement via X-Client-Token (client) ou admin (staff).
router.register(
    r"commandes",
    CommandeViewSet,
    basename="commandes",
)


# ============================================================================
# ROUTES ADMINISTRATEUR
# ============================================================================

router.register(
    r"admin/clients",
    ClientViewSet,
    basename="admin-clients",
)

router.register(
    r"admin/rendezvous",
    RendezVousViewSet,
    basename="admin-rendezvous",
)

router.register(
    r"admin/participations",
    ParticipationEvenementViewSet,
    basename="admin-participations",
)

router.register(
    r"admin/paniers",
    PanierViewSet,
    basename="admin-paniers",
)

router.register(
    r"admin/commandes",
    CommandeViewSet,
    basename="admin-commandes",
)

router.register(
    r"admin/codes-acces",
    CodeAccesFormationViewSet,
    basename="admin-codes-acces",
)

router.register(
    r"admin/inscriptions-formation",
    InscriptionFormationViewSet,
    basename="admin-inscriptions-formation",
)

router.register(
    r"admin/moyens-paiement",
    MoyenPaiementViewSet,
    basename="admin-moyens-paiement",
)

router.register(
    r"admin/transactions",
    TransactionPaiementViewSet,
    basename="admin-transactions",
)

router.register(
    r"admin/avis-produits",
    AvisProduitViewSet,
    basename="admin-avis-produits",
)

router.register(
    r"admin/promotions",
    PromotionViewSet,
    basename="admin-promotions",
)

router.register(
    r"admin/wishlists",
    WishlistViewSet,
    basename="admin-wishlists",
)

router.register(
    r"admin/contacts",
    ContactMessageViewSet,
    basename="admin-contacts",
)

router.register(
    r"admin/notifications",
    NotificationViewSet,
    basename="admin-notifications",
)

router.register(
    r"admin/admin-logs",
    AdminLogViewSet,
    basename="admin-admin-logs",
)

router.register(
    r"admin/site-settings",
    SiteSettingsViewSet,
    basename="admin-site-settings",
)

router.register(
    r"admin/inscriptions-relooking",
    AdminInscriptionRelookingViewSet,
    basename="admin-inscriptions-relooking",
)


# ============================================================================
# URLS
# ============================================================================

urlpatterns = [
    # ------------------------------------------------------------------------
    # Authentification administrateur
    # ------------------------------------------------------------------------
    path(
        "token/",
        CustomTokenObtainView.as_view(),
        name="token-obtain",
    ),

    path(
        "token/refresh/",
        CustomTokenRefreshView.as_view(),
        name="token-refresh",
    ),

    path(
        "me/",
        MeView.as_view(),
        name="current-user",
    ),

    # ------------------------------------------------------------------------
    # Authentification client
    # ------------------------------------------------------------------------
    path(
        "client/register/",
        ClientRegisterView.as_view(),
        name="client-register",
    ),

    path(
        "client/login/",
        ClientLoginView.as_view(),
        name="client-login",
    ),

    # ------------------------------------------------------------------------
    # OTP
    # ------------------------------------------------------------------------
    path(
        "send-otp/",
        RequestOTPView.as_view(),
        name="send-otp",
    ),

    path(
        "verify-otp/",
        VerifyOTPView.as_view(),
        name="verify-otp",
    ),

    path(
        "register/",
        RegisterView.as_view(),
        name="register",
    ),

    # ------------------------------------------------------------------------
    # Panier client authentifié
    # ------------------------------------------------------------------------
    path(
        "client/panier/<int:client_id>/",
        PanierView.as_view(),
        name="client-panier",
    ),

    path(
        "client/panier/<int:client_id>/commander/",
        CommandeDepuisPanierView.as_view(),
        name="commande-depuis-panier",
    ),

    # ------------------------------------------------------------------------
    # Dashboard administrateur
    # ------------------------------------------------------------------------
    path(
        "admin/dashboard/stats/",
        DashboardStatsView.as_view(),
        name="dashboard-stats",
    ),

    # ------------------------------------------------------------------------
    # Formulaire public de demande de relooking
    # ------------------------------------------------------------------------
    path(
        "inscriptions-relooking/",
        InscriptionRelookingView.as_view(),
        name="inscription-relooking-create",
    ),

    # ------------------------------------------------------------------------
    # Consultation publique des moyens de paiement actifs
    # ------------------------------------------------------------------------
    path(
        "moyens-paiement-publics/",
        moyens_paiement_publics,
        name="moyens-paiement-publics",
    ),

    # ------------------------------------------------------------------------
    # Router DRF
    # ------------------------------------------------------------------------
    path(
        "",
        include(router.urls),
    ),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )
