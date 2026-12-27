from django.shortcuts import get_object_or_404
from django.utils.functional import cached_property
from rest_framework import generics, permissions, viewsets

from .models import Comment, Film, Genre
from .permissions import CommentPermission, FilmPermission, GenrePermission
from .serializers import CommentSerializer, FilmSerializer, GenreSerializer
from .services import can_see_all_comments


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


class FilmCommentsView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer

    @cached_property
    def film(self):
        return get_object_or_404(Film, pk=self.kwargs['film_id'])

    def get_queryset(self):
        comments = self.film.comments.select_related('user').order_by('second')
        if can_see_all_comments(self.request.user, self.film):
            return comments
        return comments.filter(user=self.request.user)

    def get_serializer_context(self):
        return {**super().get_serializer_context(), 'film': self.film}

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, film=self.film)


class CommentDetailView(generics.DestroyAPIView):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated, CommentPermission]