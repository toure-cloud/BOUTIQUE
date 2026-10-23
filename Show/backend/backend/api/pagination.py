from rest_framework.pagination import PageNumberPagination


class StandardPagination(PageNumberPagination):
    """
    Pagination standard du projet.
    - 12 éléments par défaut
    - le client peut demander ?page_size=N (max 100)
    """
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 100