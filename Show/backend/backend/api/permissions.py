# api/permissions.py
from rest_framework.permissions import BasePermission, IsAdminUser


class IsAdminUserOrOptions(BasePermission):
    """
    Autorise les requêtes OPTIONS (preflight CORS) sans authentification,
    mais exige IsAdminUser pour toutes les autres méthodes.
    """

    def has_permission(self, request, view):
        if request.method == "OPTIONS":
            return True
        return IsAdminUser().has_permission(request, view)