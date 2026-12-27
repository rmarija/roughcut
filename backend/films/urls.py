from rest_framework.routers import SimpleRouter

from .views import FilmViewSet, GenreViewSet

router = SimpleRouter()
router.register('films', FilmViewSet)
router.register('genres', GenreViewSet)

urlpatterns = router.urls