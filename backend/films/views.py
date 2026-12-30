from django.shortcuts import get_object_or_404
from django.utils.functional import cached_property
from rest_framework import generics, permissions, serializers, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .analytics import get_analytics
from .models import Comment, Film, Genre, Viewing, ViewingEvent
from .permissions import (
    AnalyticsPermission,
    CommentPermission,
    FilmPermission,
    GenrePermission,
    ViewingPermission,
)
from .serializers import (
    CommentSerializer,
    FilmSerializer,
    GenreSerializer,
    ViewingEventSerializer,
    ViewingSerializer,
)
from .services import (
    can_see_all_comments,
    finish_viewing,
    save_progress,
    start_viewing,
)


class FilmMixin:
    @cached_property
    def film(self):
        return get_object_or_404(Film, pk=self.kwargs['film_id'])


class ViewingMixin(FilmMixin):
    permission_classes = [permissions.IsAuthenticated, ViewingPermission]

    @cached_property
    def viewing(self):
        return get_object_or_404(self.film.viewings, user=self.request.user)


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

    def perform_destroy(self, instance):
        if instance.films.exists():
            raise serializers.ValidationError({'detail': 'This genre is in use.'})
        instance.delete()


class FilmCommentsView(FilmMixin, generics.ListCreateAPIView):
    serializer_class = CommentSerializer

    def get_queryset(self):
        comments = self.film.comments.select_related('user').order_by(
            'second',
            'created_at',
        )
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


class FilmViewingView(ViewingMixin, generics.GenericAPIView):
    serializer_class = ViewingSerializer

    def get(self, request, film_id):
        viewing = self.film.viewings.filter(user=request.user).first()
        return Response(self.get_serializer(viewing or Viewing()).data)

    def post(self, request, film_id):
        viewing = start_viewing(request.user, self.film)
        return Response(self.get_serializer(viewing).data)

    def patch(self, request, film_id):
        serializer = self.get_serializer(self.viewing, data=request.data)
        serializer.is_valid(raise_exception=True)
        save_progress(self.viewing, serializer.validated_data['last_second'])
        return Response(self.get_serializer(self.viewing).data)


class ViewingEventsView(ViewingMixin, generics.CreateAPIView):
    serializer_class = ViewingEventSerializer

    def get_serializer_context(self):
        return {
            **super().get_serializer_context(),
            'film': self.film,
            'viewing': self.viewing,
        }

    def perform_create(self, serializer):
        event = serializer.save(viewing=self.viewing)
        if event.event_type == ViewingEvent.EventType.FINISHED:
            finish_viewing(self.viewing)


class FilmAnalyticsView(FilmMixin, APIView):
    permission_classes = [permissions.IsAuthenticated, AnalyticsPermission]

    def get(self, request, film_id):
        return Response(get_analytics(self.film))