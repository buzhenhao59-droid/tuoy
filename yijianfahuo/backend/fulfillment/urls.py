from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import FulfillmentTaskViewSet

router = DefaultRouter()
router.register("tasks", FulfillmentTaskViewSet, basename="fulfillment-task")

urlpatterns = [
    path("fulfillment/", include(router.urls)),
]

