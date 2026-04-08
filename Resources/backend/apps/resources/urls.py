from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ResourceAssetViewSet

router = DefaultRouter()
router.register("assets", ResourceAssetViewSet, basename="resource-asset")

urlpatterns = [
    path("resources/", include(router.urls)),
]

