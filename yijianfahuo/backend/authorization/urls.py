from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AppNotificationViewSet,
    BrazilInvoiceViewSet,
    DashboardViewSet,
    OtherAuthorizationViewSet,
    PlatformViewSet,
    SourcingAccountViewSet,
    StoreGroupViewSet,
    StoreViewSet,
)

router = DefaultRouter()
router.register(r"platforms", PlatformViewSet, basename="platform")
router.register(r"groups", StoreGroupViewSet, basename="group")
router.register(r"stores", StoreViewSet, basename="store")
router.register(r"sourcing-accounts", SourcingAccountViewSet, basename="sourcing")
router.register(r"other-authorizations", OtherAuthorizationViewSet, basename="other")
router.register(r"brazil-invoices", BrazilInvoiceViewSet, basename="brazil-invoice")
router.register(r"notifications", AppNotificationViewSet, basename="notification")
router.register(r"dashboard", DashboardViewSet, basename="dashboard")

urlpatterns = [
    path("", include(router.urls)),
]
