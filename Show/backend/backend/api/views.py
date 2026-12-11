# api/views.py
from django.contrib.auth.hashers import make_password
import base64
import json
import logging
import re
import secrets
import string
from datetime import timedelta
from io import BytesIO
from rest_framework.filters import OrderingFilter

import qrcode
from django.conf import settings as django_settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.exceptions import AuthenticationFailed

from .models import (
    AdminLog,
    Actualite,
    AvisProduit,
    Client,
    Coach,
    CodeAccesFormation,
    Commande,
    ContactMessage,
    Evenement,
    FAQ,
    Forfait,
    FormationEnLigne,
    InscriptionFormation,
    InscriptionRelooking,
    LigneCommande,
    LignePanier,
    MoyenPaiement,
    Notification,
    Panier,
    ParticipationEvenement,
    Produit,
    Promotion,
    RendezVous,
    RubriqueAtelier,
    RubriqueRelookingFemme,
    RubriqueRelookingHomme,
    SiteSettings,
    TransactionPaiement,
    Wishlist,
)
from .pagination import StandardPagination
from .permissions import IsAdminUserOrOptions  # ✅ AJOUTÉ
from .serializers import (
    ActualiteSerializer,
    AdminLogSerializer,
    AvisProduitSerializer,
    ClientLoginSerializer,
    ClientRegisterSerializer,
    ClientSerializer,
    CoachSerializer,
    CodeAccesFormationSerializer,
    CommandeSerializer,
    ContactMessageSerializer,
    EvenementSerializer,
    FAQSerializer,
    ForfaitSerializer,
    FormationEnLigneSerializer,
    InscriptionFormationSerializer,
    InscriptionRelookingSerializer,
    MoyenPaiementSerializer,
    NotificationSerializer,
    PanierSerializer,
    ParticipationEvenementSerializer,
    ProduitSerializer,
    PromotionSerializer,
    RendezVousSerializer,
    RubriqueAtelierSerializer,
    RubriqueRelookingFemmeSerializer,
    RubriqueRelookingHommeSerializer,
    SiteSettingsSerializer,
    TransactionPaiementSerializer,
    WishlistSerializer,
)
from .utils import envoyer_sms_confirmation

logger = logging.getLogger(__name__)


# =============================================
# ✅ HELPERS GÉNÉRAUX
# =============================================
def generate_unique_code(model_class, field="code", length=10, max_attempts=10):
    alphabet = string.ascii_uppercase + string.digits
    for _ in range(max_attempts):
        code = "".join(secrets.choice(alphabet) for _ in range(length))
        if not model_class.objects.filter(**{field: code}).exists():
            return code
    raise RuntimeError(
        f"Impossible de générer un {field} unique après {max_attempts} essais"
    )


def generate_reference(prefix="TXN"):
    date_part = timezone.now().strftime("%Y%m%d%H%M%S")
    random_part = "".join(
        secrets.choice(string.ascii_uppercase + string.digits) for _ in range(6)
    )
    return f"{prefix}-{date_part}-{random_part}"


def get_client_from_request(request):
    if hasattr(request, "_cached_client"):
        return request._cached_client

    user = getattr(request, "user", None)
    if user and user.is_authenticated:
        client = getattr(user, "client_profile", None)
        request._cached_client = client
        return client

    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        request._cached_client = None
        return None

    raw_token = auth_header.split(" ", 1)[1].strip()
    try:
        validated = JWTAuthentication().get_validated_token(raw_token)
        user = JWTAuthentication().get_user(validated)
    except (InvalidToken, TokenError, AuthenticationFailed):
        request._cached_client = None
        return None

    client = getattr(user, "client_profile", None)
    request._cached_client = client
    return client


def require_client(request, client_id):
    client = get_client_from_request(request)
    if client is None:
        return None, Response(
            {"error": "Authentification client requise."},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    if str(client.id) != str(client_id):
        return None, Response(
            {"error": "Accès refusé à ce client."}, status=status.HTTP_403_FORBIDDEN
        )
    return client, None


def get_or_update_client(email, nom=None, prenom=None, telephone=None):
    email = email.strip().lower()
    client, created = Client.objects.get_or_create(
        email=email,
        defaults={
            "nom": (nom or "Client").strip(),
            "prenom": (prenom or "Inconnu").strip(),
            "telephone": telephone or "",
        },
    )
    if not created:
        changed_fields = []
        if not client.nom and nom:
            client.nom = nom.strip()
            changed_fields.append("nom")
        if not client.prenom and prenom:
            client.prenom = prenom.strip()
            changed_fields.append("prenom")
        if not client.telephone and telephone:
            client.telephone = telephone
            changed_fields.append("telephone")
        if changed_fields:
            client.save(update_fields=changed_fields)

    return client, created


# =============================================
# ✅ THROTTLES
# =============================================


class ClientLoginThrottle(AnonRateThrottle):
    scope = "client_login"


class VerifierCodeThrottle(AnonRateThrottle):
    scope = "verifier_code"


# =============================================
# ✅ JWT ADMIN
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class CustomTokenObtainView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        try:
            data = (
                json.loads(request.body)
                if "application/json" in (request.content_type or "")
                else request.POST
            )
            username, password = data.get("username"), data.get("password")
            if not username or not password:
                return Response(
                    {"error": "Nom d'utilisateur et mot de passe requis"}, status=400
                )

            user = authenticate(username=username, password=password)
            if user is None:
                return Response({"error": "Identifiants incorrects"}, status=401)

            refresh = RefreshToken.for_user(user)
            return Response(
                {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                    "user": {
                        "id": user.id,
                        "username": user.username,
                        "email": user.email,
                        "first_name": user.first_name,
                        "last_name": user.last_name,
                        "is_staff": user.is_staff,
                        "is_superuser": user.is_superuser,
                    },
                }
            )
        except json.JSONDecodeError:
            return Response({"error": "Format JSON invalide"}, status=400)
        except Exception:
            logger.exception("Erreur CustomTokenObtainView")
            return Response({"error": "Erreur serveur"}, status=500)


@method_decorator(csrf_exempt, name="dispatch")
class CustomTokenRefreshView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        try:
            data = (
                json.loads(request.body)
                if "application/json" in (request.content_type or "")
                else request.POST
            )
            refresh_token = data.get("refresh")
            if not refresh_token:
                return Response({"error": "Token requis"}, status=400)
            try:
                refresh = RefreshToken(refresh_token)
                return Response({"access": str(refresh.access_token)})
            except TokenError:
                return Response({"error": "Token invalide ou expiré"}, status=401)
        except Exception:
            logger.exception("Erreur CustomTokenRefreshView")
            return Response({"error": "Erreur serveur"}, status=500)


class MeView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
            }
        )


# =============================================
# ✅ CLIENT AUTH (JWT)
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class ClientRegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = ClientRegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        try:
            with transaction.atomic():
                validated = serializer.validated_data
                email = validated["email"].strip().lower()
                password = validated.pop("password")

                user = User.objects.create_user(
                    username=email,
                    email=email,
                    password=password,
                    first_name=validated.get("prenom", ""),
                    last_name=validated.get("nom", ""),
                )
                client = Client.objects.create(
                    user=user,
                    nom=validated["nom"],
                    prenom=validated["prenom"],
                    email=email,
                    telephone=validated["telephone"],
                    adresse=validated.get("adresse", ""),
                )
                refresh = RefreshToken.for_user(user)

                return Response(
                    {
                        "success": True,
                        "client": ClientSerializer(client).data,
                        "access": str(refresh.access_token),
                        "refresh": str(refresh),
                    },
                    status=201,
                )
        except Exception:
            logger.exception("Erreur ClientRegisterView")
            return Response(
                {"error": "Une erreur est survenue lors de l'inscription."}, status=500
            )


@method_decorator(csrf_exempt, name="dispatch")
class ClientLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ClientLoginThrottle]

    def post(self, request):
        serializer = ClientLoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        email = serializer.validated_data["email"]
        password = serializer.validated_data["password"]

        try:
            client = Client.objects.select_related("user").get(email=email)
        except Client.DoesNotExist:
            make_password("dummy-timing-equalizer")
            return Response({"error": "Email ou mot de passe incorrect"}, status=400)

        user = client.user
        if user is None or not user.check_password(password):
            return Response({"error": "Email ou mot de passe incorrect"}, status=400)

        if not user.is_active:
            return Response({"error": "Compte désactivé"}, status=403)

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "success": True,
                "client": ClientSerializer(client).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }
        )


# =============================================
# ✅ PANIER
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class PanierView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def _get_panier(self, client):
        panier, _ = Panier.objects.get_or_create(client=client, est_valide=False)
        return panier

    def get(self, request, client_id):
        client, error = require_client(request, client_id)
        if error:
            return error
        panier = self._get_panier(client)
        return Response(PanierSerializer(panier, context={"request": request}).data)

    def post(self, request, client_id):
        client, error = require_client(request, client_id)
        if error:
            return error

        try:
            produit_id = int(request.data.get("produit_id"))
            quantite = int(request.data.get("quantite", 1))
        except (TypeError, ValueError):
            return Response({"error": "Produit ou quantité invalide"}, status=400)

        if quantite < 1:
            return Response({"error": "Quantité minimale : 1"}, status=400)

        try:
            with transaction.atomic():
                produit = Produit.objects.select_for_update().get(id=produit_id)
                if produit.quantite_stock < quantite:
                    return Response(
                        {"error": f"Stock insuffisant ({produit.quantite_stock})"},
                        status=400,
                    )

                panier = self._get_panier(client)
                ligne, created = LignePanier.objects.get_or_create(
                    panier=panier,
                    produit=produit,
                    defaults={"quantite": quantite, "prix_unitaire": produit.prix},
                )
                if not created:
                    ligne.quantite += quantite
                    ligne.save(update_fields=["quantite"])
        except Produit.DoesNotExist:
            return Response({"error": "Produit non trouvé"}, status=404)

        return Response(
            PanierSerializer(panier, context={"request": request}).data, status=201
        )

    def delete(self, request, client_id):
        client, error = require_client(request, client_id)
        if error:
            return error
        ligne_id = request.data.get("ligne_id")
        if not ligne_id:
            return Response({"error": "ligne_id requis"}, status=400)
        panier = self._get_panier(client)
        LignePanier.objects.filter(id=ligne_id, panier=panier).delete()
        return Response(PanierSerializer(panier, context={"request": request}).data)


@method_decorator(csrf_exempt, name="dispatch")
class CommandeDepuisPanierView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request, client_id):
        client, error = require_client(request, client_id)
        if error:
            return error
        try:
            with transaction.atomic():
                panier = (
                    Panier.objects.select_for_update()
                    .filter(client=client, est_valide=False)
                    .first()
                )
                if not panier or not panier.lignes.exists():
                    return Response({"error": "Panier vide"}, status=400)

                total = sum(ligne.sous_total for ligne in panier.lignes.all())
                commande = Commande.objects.create(
                    client=client,
                    statut="EN_ATTENTE",
                    total=total,
                    adresse_livraison=request.data.get("adresse", ""),
                    ville=request.data.get("ville", ""),
                    code_postal=request.data.get("codePostal", ""),
                    telephone=request.data.get("telephone", client.telephone or ""),
                    notes=request.data.get("notes", ""),
                )
                for ligne in panier.lignes.select_related("produit"):
                    LigneCommande.objects.create(
                        commande=commande,
                        produit=ligne.produit,
                        quantite=ligne.quantite,
                        prix_unitaire=ligne.prix_unitaire,
                    )
                    produit = ligne.produit
                    produit.quantite_stock = max(
                        0, produit.quantite_stock - ligne.quantite
                    )
                    produit.save(update_fields=["quantite_stock"])

                panier.est_valide = True
                panier.save(update_fields=["est_valide"])

                try:
                    for ligne in panier.lignes.all():
                        envoyer_sms_confirmation(
                            client, commande, ligne.produit, ligne.quantite, total
                        )
                        break
                except Exception:
                    logger.exception("Erreur SMS commande panier")

                return Response(
                    {
                        "success": True,
                        "commande_id": commande.id,
                        "total": total,
                    },
                    status=201,
                )
        except Exception:
            logger.exception("Erreur CommandeDepuisPanierView")
            return Response(
                {"error": "Erreur lors de la création de la commande"}, status=500
            )


# =============================================
# ✅ BASES VIEWSETS
# =============================================


class PublicViewSet(viewsets.ModelViewSet):
    pagination_class = StandardPagination

    def get_permissions(self):
        # ✅ CORRIGÉ : "metadata" correspond à l'action OPTIONS (preflight CORS)
        if self.action in ["list", "retrieve", "metadata"]:
            return [AllowAny()]
        return [IsAdminUserOrOptions()]


class AdminOnlyViewSet(viewsets.ModelViewSet):
    pagination_class = StandardPagination

    def get_permissions(self):
        # ✅ CORRIGÉ : permet le preflight OPTIONS sans token
        return [IsAdminUserOrOptions()]


# =============================================
# ✅ VIEWSETS PUBLICS
# =============================================


class FormationEnLigneViewSet(PublicViewSet):
    queryset = FormationEnLigne.objects.filter(est_actif=True)
    serializer_class = FormationEnLigneSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        statut = self.request.query_params.get("statut")
        if statut:
            qs = qs.filter(statut=statut)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(titre__icontains=search) | Q(description__icontains=search)
            )
        return qs.order_by("ordre", "-created_at")


class EvenementViewSet(PublicViewSet):
    queryset = Evenement.objects.filter(statut__in=["A_VENIR", "EN_COURS"])
    serializer_class = EvenementSerializer

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx

    def get_queryset(self):
        qs = super().get_queryset()
        statut = self.request.query_params.get("statut")
        if statut:
            qs = qs.filter(statut=statut)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(titre__icontains=search)
                | Q(description__icontains=search)
                | Q(theme__icontains=search)
            )
        return qs


class ProduitViewSet(PublicViewSet):
    queryset = Produit.objects.filter(est_disponible=True).prefetch_related(
        "images_secondaires"
    )
    serializer_class = ProduitSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = StandardPagination
    filter_backends = [OrderingFilter]
    ordering_fields = ["prix", "note", "created_at", "nom"]
    ordering = ["-created_at"] 

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx

    def get_queryset(self):
        qs = super().get_queryset()
        categorie = self.request.query_params.get("categorie")
        if categorie:
            qs = qs.filter(categorie=categorie)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(nom__icontains=search) | Q(description__icontains=search)
            )
        return qs


class ForfaitViewSet(PublicViewSet):
    queryset = Forfait.objects.filter(est_actif=True)
    serializer_class = ForfaitSerializer


class RubriqueRelookingFemmeViewSet(PublicViewSet):
    queryset = RubriqueRelookingFemme.objects.filter(est_actif=True)
    serializer_class = RubriqueRelookingFemmeSerializer


class RubriqueRelookingHommeViewSet(PublicViewSet):
    queryset = RubriqueRelookingHomme.objects.filter(est_actif=True)
    serializer_class = RubriqueRelookingHommeSerializer


class RubriqueAtelierViewSet(PublicViewSet):
    queryset = RubriqueAtelier.objects.filter(est_actif=True)
    serializer_class = RubriqueAtelierSerializer


class CoachViewSet(PublicViewSet):
    queryset = Coach.objects.all()
    serializer_class = CoachSerializer


class ActualiteViewSet(PublicViewSet):
    queryset = Actualite.objects.filter(est_publie=True)
    serializer_class = ActualiteSerializer


class FAQViewSet(PublicViewSet):
    queryset = FAQ.objects.filter(est_actif=True)
    serializer_class = FAQSerializer


class MoyenPaiementViewSet(PublicViewSet):
    queryset = MoyenPaiement.objects.filter(est_actif=True)
    serializer_class = MoyenPaiementSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        type_paiement = self.request.query_params.get("type")
        if type_paiement:
            qs = qs.filter(type=type_paiement)
        return qs.order_by("ordre")


@method_decorator(csrf_exempt, name="dispatch")
class PaiementViewSet(viewsets.ModelViewSet):
    queryset = TransactionPaiement.objects.all().order_by("-date_creation")
    serializer_class = TransactionPaiementSerializer
    pagination_class = StandardPagination

    def get_permissions(self):
        if self.action in ["create", "generer_qr", "carte", "metadata"]:
            return [AllowAny()]
        return [IsAdminUserOrOptions()]

    @action(detail=False, methods=["post"], permission_classes=[AllowAny])
    def generer_qr(self, request):
        try:
            montant = request.data.get("montant")
            moyen_paiement_id = request.data.get("moyen_paiement")
            inscription_id = request.data.get("inscription")

            if not montant or not moyen_paiement_id:
                return Response(
                    {"error": "Montant et moyen de paiement requis"}, status=400
                )

            try:
                moyen_paiement = MoyenPaiement.objects.get(id=moyen_paiement_id)
            except MoyenPaiement.DoesNotExist:
                return Response({"error": "Moyen de paiement invalide"}, status=400)

            reference = generate_reference("QR")
            expiration = timezone.now() + timedelta(minutes=10)
            qr_data = {
                "reference": reference,
                "montant": float(montant),
                "moyen_paiement": moyen_paiement_id,
                "moyen_paiement_nom": moyen_paiement.nom,
                "inscription": inscription_id,
                "date": timezone.now().isoformat(),
                "expiration": expiration.isoformat(),
            }

            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_L,
                box_size=10,
                border=4,
            )
            qr.add_data(json.dumps(qr_data))
            qr.make(fit=True)
            img = qr.make_image(fill_color="black", back_color="white")
            buffer = BytesIO()
            img.save(buffer, format="PNG")
            qr_base64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

            transaction_obj = TransactionPaiement.objects.create(
                reference=reference,
                montant=montant,
                moyen_paiement=moyen_paiement,
                statut="EN_ATTENTE",
                date_creation=timezone.now(),
                details={
                    "qr_code": True,
                    "inscription_id": inscription_id,
                    "expiration": expiration.isoformat(),
                },
            )
            return Response(
                {
                    "success": True,
                    "qr_code": qr_base64,
                    "reference": reference,
                    "expiration": expiration.isoformat(),
                    "transaction_id": transaction_obj.id,
                    "montant": float(montant),
                    "moyen_paiement": moyen_paiement.nom,
                }
            )
        except Exception:
            logger.exception("Erreur generer_qr")
            return Response({"error": "Erreur serveur"}, status=500)

    @action(detail=False, methods=["post"], permission_classes=[AllowAny])
    def carte(self, request):
        if not getattr(django_settings, "PAIEMENT_CARTE_SIMULATION", False):
            return Response({"error": "Paiement carte indisponible."}, status=503)
        try:
            data = request.data
            inscription_id = data.get("inscription")
            if not inscription_id:
                return Response({"error": "Inscription requise"}, status=400)
            inscription = get_object_or_404(InscriptionFormation, id=inscription_id)
            numero_carte = data.get("numero_carte", "")
            if len(numero_carte) < 16:
                return Response({"error": "Numéro de carte invalide"}, status=400)

            reference = generate_reference("CRD")
            transaction_obj = TransactionPaiement.objects.create(
                inscription=inscription,
                montant=inscription.montant,
                statut="EN_ATTENTE",
                reference=reference,
                details={
                    "type": "CARTE_BANCAIRE",
                    "titulaire": data.get("titulaire", ""),
                    "dernier_chiffres": numero_carte[-4:],
                },
            )
            return Response(
                {
                    "success": True,
                    "message": "Paiement en cours de traitement",
                    "reference": reference,
                    "transaction_id": transaction_obj.id,
                    "data": TransactionPaiementSerializer(transaction_obj).data,
                }
            )
        except Exception:
            logger.exception("Erreur paiement carte")
            return Response({"error": "Erreur serveur"}, status=500)


# =============================================
# ✅ INSCRIPTIONS FORMATION
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class InscriptionFormationViewSet(viewsets.ModelViewSet):
    queryset = InscriptionFormation.objects.all()
    serializer_class = InscriptionFormationSerializer
    pagination_class = StandardPagination

    def get_permissions(self):
        if self.action in ["create", "verifier_code", "metadata"]:
            return [AllowAny()]
        return [IsAdminUserOrOptions()]

    def get_queryset(self):
        qs = super().get_queryset().select_related("client", "formation", "code_acces")
        formation_id = self.request.query_params.get("formation")
        if formation_id:
            qs = qs.filter(formation_id=formation_id)
        client_id = self.request.query_params.get("client")
        if client_id:
            qs = qs.filter(client_id=client_id)
        statut = self.request.query_params.get("statut")
        if statut:
            qs = qs.filter(statut=statut)
        return qs.order_by("-date_inscription")

    def create(self, request, *args, **kwargs):
        try:
            data = request.data.copy()
            formation_id = data.get("formation")
            if not formation_id:
                return Response({"error": "La formation est requise"}, status=400)

            formation = get_object_or_404(FormationEnLigne, id=formation_id)
            email = data.get("email")
            if not email:
                return Response({"error": "L'email est requis"}, status=400)

            client, _ = get_or_update_client(
                email=email,
                nom=data.get("nom"),
                prenom=data.get("prenom"),
                telephone=data.get("telephone"),
            )
            if InscriptionFormation.objects.filter(
                formation=formation, client=client
            ).exists():
                return Response(
                    {"error": "Vous êtes déjà inscrit à cette formation"}, status=400
                )

            inscription = InscriptionFormation.objects.create(
                formation=formation,
                client=client,
                statut="EN_ATTENTE",
                montant=formation.prix,
                notes=data.get("notes", ""),
            )
            return Response(
                {
                    "success": True,
                    "message": "Inscription réussie",
                    "data": self.get_serializer(inscription).data,
                    "id": inscription.id,
                },
                status=201,
            )
        except Exception:
            logger.exception("Erreur InscriptionFormation.create")
            return Response({"error": "Une erreur est survenue"}, status=500)

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[AllowAny],
        throttle_classes=[VerifierCodeThrottle],
    )
    @action(detail=True, methods=["post"])
    def generer_code(self, request, pk=None):
        try:
            with transaction.atomic():
               inscription = self.get_object()

            # Vérifier si un code existe déjà
            if inscription.code_acces:
                return Response(
                    {"success": False, "message": "Un code d'accès existe déjà pour cette inscription."},
                    status=400,
                )

            # Générer un code unique (la fonction generate_unique_code existe déjà dans votre fichier)
            code_str = generate_unique_code(CodeAccesFormation, length=8)

            # Date d'expiration (ex: 30 jours à partir de maintenant)
            expiration = timezone.now() + timedelta(days=30)

            # Créer le code d'accès
            code_acces = CodeAccesFormation.objects.create(
                formation=inscription.formation,
                client=inscription.client,
                code=code_str,
                statut='ACTIF',
                date_expiration=expiration,
                montant_paye=inscription.montant,
                reference_paiement=inscription.reference_paiement or generate_reference("PAY")
            )

            # Lier le code à l'inscription et valider le paiement
            inscription.code_acces = code_acces
            inscription.statut = "PAYEE"
            inscription.save(update_fields=["code_acces", "statut"])

            return Response(
                {
                    "success": True,
                    "message": "Code généré et inscription validée avec succès.",
                    "code": code_str,
                    "data": self.get_serializer(inscription).data,
                }
            )
        except Exception:
           logger.exception("Erreur generer_code")
           return Response({"error": "Erreur serveur"}, status=500)
       
    def verifier_code(self, request, pk=None):
        try:
            code = request.data.get("code")
            email = request.data.get("email")
            if not code or not email:
                return Response({"error": "Le code et l'email sont requis"}, status=400)

            try:
                code_acces = CodeAccesFormation.objects.get(
                    code=code, client__email=email, statut="ACTIF"
                )
            except CodeAccesFormation.DoesNotExist:
                return Response(
                    {"error": "Code d'accès invalide ou expiré"}, status=404
                )

            if code_acces.date_expiration < timezone.now():
                code_acces.statut = "EXPIRE"
                code_acces.save(update_fields=["statut"])
                return Response({"error": "Code d'accès expiré"}, status=400)

            inscription = InscriptionFormation.objects.filter(
                code_acces=code_acces, statut="PAYEE"
            ).first()
            if not inscription:
                return Response({"error": "Aucune inscription trouvée"}, status=404)

            return Response(
                {
                    "success": True,
                    "message": "Code valide",
                    "formation": {
                        "id": inscription.formation.id,
                        "titre": inscription.formation.titre,
                        "video_url": inscription.formation.video_url,
                        "replay_url": inscription.formation.replay_url,
                    },
                    "client": {
                        "id": inscription.client.id,
                        "nom": inscription.client.nom,
                        "prenom": inscription.client.prenom,
                        "email": inscription.client.email,
                    },
                    "code_acces": code_acces.code,
                }
            )
        except Exception:
            logger.exception("Erreur verifier_code")
            return Response({"error": "Erreur serveur"}, status=500)

    @action(detail=True, methods=["post"])
    def valider_paiement(self, request, pk=None):
        try:
            with transaction.atomic():
                inscription = self.get_object()
                if inscription.statut == "PAYEE":
                    return Response(
                        {"success": False, "message": "Le paiement est déjà validé"},
                        status=400,
                    )
                inscription.statut = "PAYEE"
                inscription.save(update_fields=["statut"])
                TransactionPaiement.objects.create(
                    inscription=inscription,
                    montant=inscription.montant,
                    statut="REUSSI",
                    reference=generate_reference("PAY"),
                    date_validation=timezone.now(),
                    details={
                        "type": "validation_manuelle",
                        "valide_par": (
                            request.user.username
                            if request.user.is_authenticated
                            else "admin"
                        ),
                    },
                )
                return Response(
                    {
                        "success": True,
                        "message": "Paiement validé avec succès",
                        "data": self.get_serializer(inscription).data,
                    }
                )
        except Exception:
            logger.exception("Erreur valider_paiement")
            return Response({"error": "Erreur serveur"}, status=500)

    @action(detail=True, methods=["post"])
    def refuser(self, request, pk=None):
        try:
            inscription = self.get_object()
            if inscription.statut == "ANNULEE":
                return Response(
                    {"success": False, "message": "L'inscription est déjà annulée"},
                    status=400,
                )
            inscription.statut = "ANNULEE"
            inscription.save(update_fields=["statut"])
            return Response(
                {
                    "success": True,
                    "message": "Inscription refusée avec succès",
                    "data": self.get_serializer(inscription).data,
                }
            )
        except Exception:
            logger.exception("Erreur refuser")
            return Response({"error": "Erreur serveur"}, status=500)


# =============================================
# ✅ PARTICIPATION ÉVÉNEMENT
# =============================================


def valider_telephone(telephone):
    if not telephone:
        return None, "Le numéro de téléphone est obligatoire."
    chiffres = re.sub(r"\D", "", str(telephone))
    if len(chiffres) < 8:
        return None, "Le numéro doit contenir au moins 8 chiffres."
    if len(chiffres) > 15:
        return None, "Le numéro ne doit pas dépasser 15 chiffres."
    if not re.match(r"^0\d{9}$", chiffres):
        return None, "Format attendu : 10 chiffres commençant par 0."
    return chiffres, None


class ParticipationEvenementViewSet(viewsets.ModelViewSet):
    queryset = ParticipationEvenement.objects.all()
    serializer_class = ParticipationEvenementSerializer
    pagination_class = StandardPagination

    def get_permissions(self):
        if self.action in ["create", "metadata"]:
            return [AllowAny()]
        return [IsAdminUserOrOptions()]

    def get_queryset(self):
        qs = super().get_queryset()
        evenement_id = self.request.query_params.get("evenement")
        if evenement_id:
            qs = qs.filter(evenement_id=evenement_id)
        client_id = self.request.query_params.get("client")
        if client_id:
            qs = qs.filter(client_id=client_id)
        return qs.select_related("client", "evenement").order_by("-date_inscription")

    def create(self, request, *args, **kwargs):
        try:
            data = request.data.copy()
            evenement_id = data.get("evenement")
            if not evenement_id:
                return Response({"evenement": ["L'événement est requis."]}, status=400)

            email = str(data.get("email", "")).strip().lower()
            if not email or "@" not in email:
                return Response({"email": ["Email invalide."]}, status=400)

            with transaction.atomic():
                evenement = Evenement.objects.select_for_update().get(id=evenement_id)
                if evenement.places_restantes < 1:
                    return Response({"error": "Événement complet."}, status=400)

                client, _ = get_or_update_client(
                    email=email,
                    nom=data.get("nom"),
                    prenom=data.get("prenom"),
                    telephone=data.get("telephone"),
                )
                if ParticipationEvenement.objects.filter(
                    evenement=evenement, client=client
                ).exists():
                    return Response({"error": "Vous êtes déjà inscrit."}, status=400)

                participation = ParticipationEvenement.objects.create(
                    evenement=evenement,
                    client=client,
                    statut="INSCRIT",
                    notes=data.get("notes", ""),
                )
                evenement.places_restantes -= 1
                evenement.save(update_fields=["places_restantes"])

                return Response(
                    {
                        "success": True,
                        "message": "Inscription réussie",
                        "data": self.get_serializer(participation).data,
                        "places_restantes": evenement.places_restantes,
                    },
                    status=201,
                )
        except Evenement.DoesNotExist:
            return Response({"evenement": ["Événement non trouvé."]}, status=404)
        except Exception:
            logger.exception("Erreur ParticipationEvenement.create")
            return Response({"error": "Une erreur interne est survenue."}, status=500)


# =============================================
# ✅ VIEWSETS ADMIN
# =============================================


class ClientViewSet(AdminOnlyViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer


class RendezVousViewSet(AdminOnlyViewSet):
    queryset = RendezVous.objects.all()
    serializer_class = RendezVousSerializer


class PanierViewSet(AdminOnlyViewSet):
    queryset = Panier.objects.all()
    serializer_class = PanierSerializer


class CodeAccesFormationViewSet(AdminOnlyViewSet):
    queryset = CodeAccesFormation.objects.all()
    serializer_class = CodeAccesFormationSerializer


class AvisProduitViewSet(AdminOnlyViewSet):
    queryset = AvisProduit.objects.all()
    serializer_class = AvisProduitSerializer


class PromotionViewSet(AdminOnlyViewSet):
    queryset = Promotion.objects.all()
    serializer_class = PromotionSerializer


class WishlistViewSet(AdminOnlyViewSet):
    queryset = Wishlist.objects.all()
    serializer_class = WishlistSerializer


class ContactMessageViewSet(AdminOnlyViewSet):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer


class NotificationViewSet(AdminOnlyViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer


class AdminLogViewSet(AdminOnlyViewSet):
    queryset = AdminLog.objects.all()
    serializer_class = AdminLogSerializer


class SiteSettingsViewSet(AdminOnlyViewSet):
    queryset = SiteSettings.objects.all()
    serializer_class = SiteSettingsSerializer


# =============================================
# ✅ COMMANDES
# =============================================


class CommandeViewSet(viewsets.ModelViewSet):
    queryset = Commande.objects.all().order_by("-date_commande")
    serializer_class = CommandeSerializer
    pagination_class = StandardPagination

    def get_permissions(self):
        if self.action in ["create", "list", "metadata"]:
            return [AllowAny()]
        return [IsAdminUserOrOptions()]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx

    def get_queryset(self):
        qs = (
            super()
            .get_queryset()
            .select_related("client")
            .prefetch_related("lignes__produit")
        )
        if self.request.user.is_authenticated and self.request.user.is_staff:
            client_id = self.request.query_params.get("client")
            if client_id:
                qs = qs.filter(client_id=client_id)
        else:
            client = get_client_from_request(self.request)
            if client is None:
                return Commande.objects.none()
            qs = qs.filter(client=client)

        statut = self.request.query_params.get("statut")
        if statut:
            qs = qs.filter(statut=statut)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(id__icontains=search)
                | Q(client__nom__icontains=search)
                | Q(client__prenom__icontains=search)
                | Q(adresse_livraison__icontains=search)
            )
        return qs

    def create(self, request, *args, **kwargs):
        try:
            data = request.data.copy()
            email = data.get("email")
            if not email:
                return Response({"error": "L'email est requis"}, status=400)
            produit_id = data.get("produit_id")
            if not produit_id:
                return Response({"error": "Le produit est requis"}, status=400)

            try:
                quantite = int(data.get("quantite", 1))
            except (TypeError, ValueError):
                return Response({"error": "Quantité invalide"}, status=400)
            if quantite <= 0:
                return Response({"error": "Quantité invalide"}, status=400)

            with transaction.atomic():
                produit = Produit.objects.select_for_update().get(id=produit_id)
                if produit.quantite_stock < quantite:
                    return Response(
                        {"error": f"Stock insuffisant ({produit.quantite_stock})"},
                        status=400,
                    )

                client, _ = get_or_update_client(
                    email=email,
                    nom=data.get("nom"),
                    prenom=data.get("prenom"),
                    telephone=data.get("telephone"),
                )
                prix_unitaire = (
                    produit.prix_promotion
                    if produit.est_en_promotion and produit.prix_promotion
                    else produit.prix
                )
                total = float(prix_unitaire) * quantite

                commande = Commande.objects.create(
                    client=client,
                    statut="EN_ATTENTE",
                    total=total,
                    adresse_livraison=data.get("adresse", ""),
                    ville=data.get("ville", ""),
                    code_postal=data.get("codePostal", ""),
                    telephone=client.telephone or "",
                    notes=data.get("notes", ""),
                )
                LigneCommande.objects.create(
                    commande=commande,
                    produit=produit,
                    quantite=quantite,
                    prix_unitaire=prix_unitaire,
                )
                produit.quantite_stock = max(0, produit.quantite_stock - quantite)
                produit.save(update_fields=["quantite_stock"])

                try:
                    envoyer_sms_confirmation(client, commande, produit, quantite, total)
                except Exception:
                    logger.exception("Erreur SMS commande")

                return Response(
                    {
                        "success": True,
                        "message": "Commande créée avec succès",
                        "data": self.get_serializer(commande).data,
                        "id": commande.id,
                    },
                    status=201,
                )
        except Produit.DoesNotExist:
            return Response({"error": "Produit non trouvé"}, status=404)
        except Exception:
            logger.exception("Erreur CommandeViewSet.create")
            return Response({"error": "Erreur serveur"}, status=500)


# =============================================
# ✅ DASHBOARD STATS
# =============================================


class DashboardStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        try:
            now = timezone.now()
            first_day_of_month = now.replace(
                day=1, hour=0, minute=0, second=0, microsecond=0
            )
            stats = {
                "users": User.objects.count(),
                "clients": Client.objects.count(),
                "events": Evenement.objects.count(),
                "products": Produit.objects.count(),
                "formations": FormationEnLigne.objects.count(),
                "inscriptions": InscriptionFormation.objects.count(),
                "pending_payments": TransactionPaiement.objects.filter(
                    statut="EN_ATTENTE"
                ).count(),
                "revenue": float(
                    TransactionPaiement.objects.filter(statut="REUSSI").aggregate(
                        total=Sum("montant")
                    )["total"]
                    or 0
                ),
            }
            return Response({"success": True, "stats": stats})
        except Exception:
            logger.exception("Erreur DashboardStatsView")
            return Response({"error": "Erreur serveur"}, status=500)


# =============================================
# ✅ INSCRIPTION RELOOKING
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class InscriptionRelookingView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = InscriptionRelookingSerializer(data=request.data)
        if serializer.is_valid():
            inscription = serializer.save()
            return Response({"success": True, "id": inscription.id}, status=201)
        return Response(serializer.errors, status=400)


class AdminInscriptionRelookingViewSet(AdminOnlyViewSet):
    queryset = InscriptionRelooking.objects.all()
    serializer_class = InscriptionRelookingSerializer


# =============================================
# ✅ STUBS OTP
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class RequestOTPView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = request.data.get("email")
        return Response({"success": True, "message": "Code envoyé", "email": email})


@method_decorator(csrf_exempt, name="dispatch")
class VerifyOTPView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        return Response({"success": True, "message": "Code vérifié"})


@method_decorator(csrf_exempt, name="dispatch")
class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        return Response({"success": True, "message": "Utilisateur créé"})


# =============================================
# ✅ TRANSACTION PAIEMENT VIEWSET
# =============================================


@method_decorator(csrf_exempt, name="dispatch")
class TransactionPaiementViewSet(viewsets.ModelViewSet):
    queryset = TransactionPaiement.objects.all()
    serializer_class = TransactionPaiementSerializer
    pagination_class = StandardPagination

    def get_permissions(self):
        if self.action in ["create", "metadata"]:
            return [AllowAny()]
        return [IsAdminUserOrOptions()]

    def create(self, request, *args, **kwargs):
        try:
            data = request.data.copy()
            inscription_id = data.get("inscription")
            if not inscription_id:
                return Response({"error": "L'inscription est requise"}, status=400)

            inscription = get_object_or_404(InscriptionFormation, id=inscription_id)

            transaction_obj = TransactionPaiement.objects.create(
                inscription=inscription,
                moyen_paiement_id=data.get("moyen_paiement"),
                montant=inscription.montant,
                statut="EN_ATTENTE",
                reference=generate_reference("TXN"),
                details=data.get("details", {}),
            )

            return Response(
                {
                    "success": True,
                    "message": "Transaction créée. En attente de confirmation.",
                    "data": self.get_serializer(transaction_obj).data,
                    "reference": transaction_obj.reference,
                },
                status=201,
            )
        except Exception:
            logger.exception("Erreur TransactionPaiementViewSet.create")
            return Response({"error": "Erreur serveur"}, status=500)


@api_view(["GET"])
@permission_classes([AllowAny])
def moyens_paiement_publics(request):
    moyens = MoyenPaiement.objects.filter(est_actif=True).order_by("ordre", "nom")
    serializer = MoyenPaiementSerializer(
        moyens, many=True, context={"request": request}
    )
    return Response(serializer.data)