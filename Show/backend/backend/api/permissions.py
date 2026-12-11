from rest_framework.permissions import BasePermission, IsAdminUser

class IsAdminUserOrOptions(BasePermission):
    """
    Autorise uniquement les administrateurs/staff.

    Les requêtes OPTIONS sont autorisées pour permettre le preflight CORS.
    OPTIONS ne donne accès à aucune donnée métier : elle permet uniquement
    au navigateur de vérifier les méthodes et headers autorisés.
    """

    message = "Accès réservé aux administrateurs."

    def has_permission(self, request, view):
        if request.method == "OPTIONS":
            return True

        return IsAdminUser().has_permission(request, view)


class IsAuthenticatedClient(BasePermission):
    """
    Autorise un utilisateur Django authentifié possédant un profil Client.
    """

    message = "Authentification client requise."

    def has_permission(self, request, view):
        if request.method == "OPTIONS":
            return True

        user = getattr(request, "user", None)

        if not user or not user.is_authenticated:
            return False

        return hasattr(user, "client_profile")


class IsAdminOrAuthenticatedClient(BasePermission):
    """
    Autorise un administrateur ou un client authentifié.
    """

    message = "Authentification requise."

    def has_permission(self, request, view):
        if request.method == "OPTIONS":
            return True

        user = getattr(request, "user", None)

        if not user or not user.is_authenticated:
            return False

        return bool(
            user.is_staff
            or hasattr(user, "client_profile")
        )


class IsOwnerOrAdmin(BasePermission):
    """
    Vérification générique de propriété.

    Cette permission ne doit pas remplacer le filtrage du queryset.
    Le queryset doit toujours être filtré côté vue.
    """

    message = "Vous n'avez pas accès à cette ressource."

    def has_permission(self, request, view):
        if request.method == "OPTIONS":
            return True

        user = getattr(request, "user", None)

        return bool(
            user
            and user.is_authenticated
            and (
                user.is_staff
                or hasattr(user, "client_profile")
            )
        )

    def has_object_permission(self, request, view, obj):
        user = getattr(request, "user", None)

        if not user or not user.is_authenticated:
            return False

        if user.is_staff:
            return True

        client = getattr(user, "client_profile", None)

        if client is None:
            return False

        obj_client = getattr(obj, "client", None)

        return obj_client == client
