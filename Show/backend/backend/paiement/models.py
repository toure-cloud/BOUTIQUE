from django.db import models
import uuid

class Transaction(models.Model):
    STATUTS = [
        ("EN_ATTENTE", "En attente"),
        ("PAYE", "Payé"),
        ("ECHOUE", "Échoué"),
        ("ANNULE", "Annulé"),
        ("REMBOURSE", "Remboursé"),
    ]

    reference = models.CharField(max_length=100, unique=True, default=uuid.uuid4)
    montant = models.DecimalField(max_digits=12, decimal_places=2)
    devise = models.CharField(max_length=10, default="XOF")
    moyen_paiement = models.ForeignKey(
    "api.MoyenPaiement",   # ✅ app.Modèle explicite
    on_delete=models.PROTECT,
    null=True,
    blank=True,
)
    statut = models.CharField(max_length=20, choices=STATUTS, default="EN_ATTENTE")
    provider = models.CharField(max_length=30, default="CINETPAY")
    provider_ref = models.CharField(max_length=200, blank=True)
    payment_url = models.URLField(blank=True)
    payload_webhook = models.JSONField(default=dict, blank=True)
    date_creation = models.DateTimeField(auto_now_add=True)
    date_paiement = models.DateTimeField(null=True, blank=True)

    # Lien optionnel vers l'objet métier (formation, commande, événement)
    objet_type = models.CharField(max_length=50, blank=True)
    objet_id = models.PositiveIntegerField(null=True, blank=True)

class Meta:
    ordering = ["-date_creation"]

    def __str__(self):
        return f"{self.reference} — {self.montant} {self.devise} ({self.statut})"