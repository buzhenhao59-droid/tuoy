from django.urls import path
from .views import (
    CategoryTreeView, CategoryListCreateView, CategoryDetailView,
    SupplierListCreateView, SupplierDetailView,
    ItemListCreateView, ItemDetailView, ItemSearchView,
)
from .barcode_views import ItemBarcodeView, ItemQRCodeView

urlpatterns = [
    path('categories/tree/', CategoryTreeView.as_view()),
    path('categories/', CategoryListCreateView.as_view()),
    path('categories/<int:pk>/', CategoryDetailView.as_view()),
    path('suppliers/', SupplierListCreateView.as_view()),
    path('suppliers/<int:pk>/', SupplierDetailView.as_view()),
    path('', ItemListCreateView.as_view()),
    path('search/', ItemSearchView.as_view()),
    path('<int:pk>/barcode/', ItemBarcodeView.as_view()),
    path('<int:pk>/qrcode/', ItemQRCodeView.as_view()),
    path('<int:pk>/', ItemDetailView.as_view()),
]
