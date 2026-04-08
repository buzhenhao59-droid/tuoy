from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import DataViewSet, InfluencerViewSet, ProjectViewSet, TagViewSet

router = DefaultRouter()
router.register("tags", TagViewSet, basename="starselect-tag")
router.register("influencers", InfluencerViewSet, basename="starselect-influencer")
router.register("projects", ProjectViewSet, basename="starselect-project")
router.register("data", DataViewSet, basename="starselect-data")

urlpatterns = [
    path("", include(router.urls)),
]

