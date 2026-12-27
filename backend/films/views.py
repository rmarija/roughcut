from rest_framework import permissions, viewsets

from .models import Film
from .permissions import FilmPermission
from .serializers import FilmSerializer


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