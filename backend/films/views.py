from rest_framework import permissions, viewsets

from .models import Film, Genre
from .permissions import FilmPermission, GenrePermission
from .serializers import FilmSerializer, GenreSerializer


class FilmViewSet(viewsets.ModelViewSet):
    queryset = (
        Film.objects
        .select_related('author')
        .prefetch_related('genres')
        .order_by('-created_at')
    )
    serializer_class = FilmSerializer
    permission_classes = [permissions.IsAuthenticated, FilmPermission]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class GenreViewSet(viewsets.ModelViewSet):
    queryset = Genre.objects.order_by('name')
    serializer_class = GenreSerializer
    permission_classes = [permissions.IsAuthenticated, GenrePermission]