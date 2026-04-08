from django.urls import path
from .views import WarehouseListCreateView, WarehouseDetailView, LocationListCreateView, LocationDetailView

urlpatterns = [
    path('warehouses/', WarehouseListCreateView.as_view()),
    path('warehouses/<int:pk>/', WarehouseDetailView.as_view()),
    path('locations/', LocationListCreateView.as_view()),
    path('locations/<int:pk>/', LocationDetailView.as_view()),
]
