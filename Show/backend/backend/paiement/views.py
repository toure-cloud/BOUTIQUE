# paiements/views.py
import logging
import uuid
from decimal import Decimal
from django.conf import settings
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import Transaction
from .services.cinetpay import CinetPayClient, CinetPayError

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────
# 1. INITIER UN PAIEMENT
# ─────────────────────────────────────────────────────────────
@api_view(["POST"])
@permission_classes([AllowAny])
def initier_paiement(request):
    """
    Body attendu :
        {
            "montant": 10000,
            "description": "Formation vison",
            "objet_type": "FORMATION",
            "objet_id": 3,
            "moyen_paiement": 2,
            "client": {
                "nom": "Toure",
                "prenom": "Moussa",
                "email": "test@example.com",
                "telephone": "+225XXXXXXXXXX"
            }
        }
        Retourne :
            {
                "reference": "...",
                "payment_url": "https://...",
                "payment_token": "..."
            }
            """
    data = request.data
    montant = data.get("montant")
    if not montant:
        return Response({"error": "Le montant est requis."}, status=status.HTTP_400_BAD_REQUEST)

    client = data.get("client") or {}
    if not client.get("email"):
        return Response({"error": "L'email du client est requis."}, status=status.HTTP_400_BAD_REQUEST)

    reference = data.get("reference") or f"TXN-{uuid.uuid4().hex[:12].upper()}"

    transaction = Transaction.objects.create(
        reference=reference,
        montant=Decimal(str(montant)),
        devise=data.get("devise", "XOF"),
        moyen_paiement_id=data.get("moyen_paiement") or None,
        statut="EN_ATTENTE",
        provider="CINETPAY",
        objet_type=data.get("objet_type", ""),
        objet_id=data.get("objet_id"),
    )

    site_url = getattr(settings, "SITE_URL", "https://www.madametibetia.com")
    return_url = f"{site_url}/paiement/retour?ref={reference}"
    notify_url = f"{site_url}/api/paiements/webhook/cinetpay/"

    try:
        client_cp = CinetPayClient()
        result = client_cp.initier_paiement(
            transaction_id=reference,
            montant=transaction.montant,
            description=data.get("description", "Paiement Madame Tibetia"),
            customer=client,
            return_url=return_url,
            notify_url=notify_url,
            channels=data.get("channels"),  # ALL, MOBILE_MONEY, CREDIT_CARD
            metadata={
                "objet_type": transaction.objet_type,
                "objet_id": transaction.objet_id,
            },
        )
    except CinetPayError as e:
        transaction.statut = "ECHOUE"
        transaction.payload_webhook = {"error": str(e), "code": e.code}
        transaction.save()
        return Response({"error": str(e), "detail": e.payload}, status=status.HTTP_502_BAD_GATEWAY)

    transaction.payment_url = result.get("payment_url", "")
    transaction.provider_ref = result.get("payment_token", "")
    transaction.save()

    return Response(
        {
            "reference": transaction.reference,
            "payment_url": transaction.payment_url,
            "payment_token": transaction.provider_ref,
        },
        status=status.HTTP_201_CREATED,
    )


# ─────────────────────────────────────────────────────────────
# 2. WEBHOOK CINETPAY
# ─────────────────────────────────────────────────────────────
@api_view(["POST"])
@permission_classes([AllowAny])
def webhook_cinetpay(request):
    """
    CinetPay envoie une notification POST ici quand un paiement change de statut.
    On vérifie le statut auprès de CinetPay via payment/check pour éviter toute
    falsification.
    """
    data = request.data or {}
    transaction_id = data.get("cpm_trans_id") or data.get("transaction_id")
    if not transaction_id:
        logger.warning("Webhook CinetPay sans transaction_id : %s", data)
        return Response({"ok": False, "error": "transaction_id manquant"}, status=400)

    try:
        transaction = Transaction.objects.get(reference=transaction_id)
    except Transaction.DoesNotExist:
        logger.warning("Webhook CinetPay : transaction inconnue %s", transaction_id)
        return Response({"ok": False, "error": "Transaction inconnue"}, status=404)

    # ✅ Idempotence : si déjà payé, on ne retraite pas
    if transaction.statut == "PAYE":
        return Response({"ok": True, "already_paid": True})

    # ✅ Vérification serveur
    try:
        client_cp = CinetPayClient()
        check = client_cp.verifier_paiement(transaction_id)
    except CinetPayError as e:
        logger.exception("Erreur CinetPay check : %s", e)
        return Response({"ok": False, "error": "Erreur vérification"}, status=502)

    # La réponse CinetPay : code == "00" → paiement réussi
    code = str(check.get("code", ""))
    cp_status = (check.get("data") or {}).get("status", "")
    is_paid = code == "00" or cp_status.upper() == "ACCEPTED"

    transaction.payload_webhook = check

    if is_paid:
        transaction.statut = "PAYE"
        transaction.date_paiement = timezone.now()
        transaction.save()

        # ✅ Déclencher la logique métier selon objet_type
        try:
            _declencher_suites(transaction)
        except Exception as e:
            logger.exception("Erreur post-paiement : %s", e)

            return Response({"ok": True, "statut": "PAYE"})

        # Sinon : échec ou annulation
        transaction.statut = "ECHOUE"
        transaction.save()
        return Response({"ok": True, "statut": "ECHOUE"})


def _declencher_suites(transaction: Transaction):
    """
    Appelée quand le paiement est confirmé. Selon objet_type, on déclenche
    la suite métier : code d'accès formation, validation commande, etc.
    """
    if transaction.objet_type == "FORMATION":
        # Marquer l'inscription payée + générer code d'accès
        # from formations.models import InscriptionFormation
        # ins = InscriptionFormation.objects.filter(id=transaction.objet_id).first()
        # if ins:
        #     ins.statut = "PAYE"
        #     ins.code_acces = generer_code_acces()
        #     ins.save()
        #     envoyer_email_code(ins)
        pass
    elif transaction.objet_type == "COMMANDE":
        # from boutique.models import Commande
        # cmd = Commande.objects.filter(id=transaction.objet_id).first()
        # if cmd: cmd.statut = "CONFIRMEE"; cmd.save()
        pass
    elif transaction.objet_type == "EVENEMENT":
        # Mettre à jour la participation, décrémenter places, envoyer billet
        pass


    # ─────────────────────────────────────────────────────────────
    # 3. STATUT D'UNE TRANSACTION (polling frontend)
    # ─────────────────────────────────────────────────────────────
@api_view(["GET"])
@permission_classes([AllowAny])
def statut_paiement(request, reference):
    transaction = get_object_or_404(Transaction, reference=reference)
    return Response(
        {
            "reference": transaction.reference,
            "statut": transaction.statut,
            "montant": str(transaction.montant),
            "devise": transaction.devise,
            "date_paiement": transaction.date_paiement,
            "objet_type": transaction.objet_type,
            "objet_id": transaction.objet_id,
        }
    )