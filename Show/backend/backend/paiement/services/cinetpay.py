import json
import logging
import requests
from decimal import Decimal
from django.conf import settings

logger = logging.getLogger(__name__)


class CinetPayError(Exception):
    def __init__(self, message, code=None, payload=None):
        super().__init__(message)
        self.code = code
        self.payload = payload

class CinetPayClient:
    BASE_URL = getattr(settings, "CINETPAY_BASE_URL", "https://api-checkout.cinetpay.com/v2")

    def __init__(self):
        self.apikey = getattr(settings, "CINETPAY_APIKEY", "")
        self.site_id = getattr(settings, "CINETPAY_SITE_ID", "")
        self.currency = getattr(settings, "CINETPAY_CURRENCY", "XOF")

        if not self.apikey or not self.site_id:
            raise CinetPayError(
                "CINETPAY_APIKEY et CINETPAY_SITE_ID doivent être configurés."
            )

    def initier_paiement(
        self,
        transaction_id,
        montant,
        description,
        customer,
        return_url,
        notify_url,
        channels=None,
        metadata=None,
    ):
        amount = int(Decimal(str(montant)))
        if amount <= 0:
            raise CinetPayError("Le montant doit être supérieur à 0.")

        payload = {
            "apikey": self.apikey,
            "site_id": self.site_id,
            "transaction_id": transaction_id,
            "amount": amount,
            "currency": self.currency,
            "description": description or f"Paiement {transaction_id}",
            "customer_name": customer.get("nom", ""),
            "customer_surname": customer.get("prenom", ""),
            "customer_email": customer.get("email", ""),
            "customer_phone_number": customer.get("telephone", ""),
            "notify_url": notify_url,
            "return_url": return_url,
            "channels": channels or getattr(settings, "CINETPAY_CHANNELS", "ALL"),
            "lang": "fr",
            "metadata": json.dumps(metadata or {}),
        }

        try:
            response = requests.post(
                f"{self.BASE_URL}/payment",
                json=payload,
                timeout=20,
            )
            data = response.json()
        except requests.RequestException as e:
            logger.exception("Erreur réseau CinetPay (initier)")
            raise CinetPayError("Impossible de contacter CinetPay.", payload=str(e))
        except ValueError:
            raise CinetPayError("Réponse CinetPay invalide (initier).")

        if data.get("code") != "201":
            logger.warning("CinetPay initier échec : %s", data)
            raise CinetPayError(
                data.get("message", "Échec de l'initialisation du paiement."),
                code=data.get("code"),
                payload=data,
            )

        info = data.get("data") or {}
        return {
            "payment_url": info.get("payment_url"),
            "payment_token": info.get("payment_token"),
            "reference": transaction_id,
            "raw": data,
        }

    def verifier_paiement(self, transaction_id):
        payload = {
            "apikey": self.apikey,
            "site_id": self.site_id,
            "transaction_id": transaction_id,
        }
        try:
            response = requests.post(
                f"{self.BASE_URL}/payment/check",
                json=payload,
                timeout=20,
            )
            data = response.json()
        except requests.RequestException:
            logger.exception("Erreur réseau CinetPay (check)")
            raise CinetPayError("Impossible de vérifier le paiement.")
        except ValueError:
            raise CinetPayError("Réponse CinetPay invalide (check).")
        return data

    def rembourser(self, transaction_id, montant, motif="Remboursement"):
        payload = {
            "apikey": self.apikey,
            "site_id": self.site_id,
            "transaction_id": transaction_id,
            "amount": int(Decimal(str(montant))),
            "motif": motif,
        }
        try:
            response = requests.post(
                f"{self.BASE_URL}/payment/refund",
                json=payload,
                timeout=20,
            )
            data = response.json()
        except requests.RequestException:
            logger.exception("Erreur réseau CinetPay (refund)")
            raise CinetPayError("Impossible de rembourser le paiement.")
        except ValueError:
            raise CinetPayError("Réponse CinetPay invalide (refund).")

        if data.get("code") != "201":
            raise CinetPayError(
                data.get("message", "Échec du remboursement."),
                code=data.get("code"),
                payload=data,
            )
        return data
