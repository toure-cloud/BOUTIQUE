from django.test import TestCase
from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Produit


class ProduitViewSetTests(APITestCase):
    def setUp(self):
        self.produit = Produit.objects.create(
            nom="Robe test",
            description="Produit de test",
            prix="1000.00",
            categorie="robes",
            image_principale="produits/test.jpg",
            quantite_stock=1,
        )
        self.url = reverse("produits-detail", args=[self.produit.pk])

    def test_staff_can_delete_product(self):
        admin = User.objects.create_user(username="admin", is_staff=True)
        self.client.force_authenticate(user=admin)

        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, 204)
        self.assertFalse(Produit.objects.filter(pk=self.produit.pk).exists())

    def test_non_staff_cannot_delete_product(self):
        user = User.objects.create_user(username="client")
        self.client.force_authenticate(user=user)

        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, 403)
        self.assertTrue(Produit.objects.filter(pk=self.produit.pk).exists())
