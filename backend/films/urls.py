from rest_framework.routers import SimpleRouter

from .views import FilmViewSet

router = SimpleRouter()
router.register('films', FilmViewSet)

urlpatterns = router.urls