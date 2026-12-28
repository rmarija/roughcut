from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import (
    CommentDetailView,
    FilmCommentsView,
    FilmViewingView,
    FilmViewSet,
    GenreViewSet,
    ViewingEventsView,
)

router = SimpleRouter()
router.register('films', FilmViewSet)
router.register('genres', GenreViewSet)

urlpatterns = router.urls + [
    path('films/<int:film_id>/comments/', FilmCommentsView.as_view()),
    path('films/<int:film_id>/viewing/', FilmViewingView.as_view()),
    path('films/<int:film_id>/viewing/events/', ViewingEventsView.as_view()),
    path('comments/<int:pk>/', CommentDetailView.as_view()),
]