from django.urls import path
from .views import (
    StockListView, StockLedgerListView,
    InboundListCreateView, InboundDetailView, InboundApproveView,
    OutboundListCreateView, OutboundDetailView, OutboundApproveView,
    DashboardView, InboundOutboundTrendView, SlowMovingView, OperationLogListView,
)
from .export_views import ExportStockView, ExportInboundView, ExportOutboundView

urlpatterns = [
    path('stock/', StockListView.as_view()),
    path('ledger/', StockLedgerListView.as_view()),
    path('inbound/', InboundListCreateView.as_view()),
    path('inbound/<int:pk>/', InboundDetailView.as_view()),
    path('inbound/<int:pk>/approve/', InboundApproveView.as_view()),
    path('outbound/', OutboundListCreateView.as_view()),
    path('outbound/<int:pk>/', OutboundDetailView.as_view()),
    path('outbound/<int:pk>/approve/', OutboundApproveView.as_view()),
    path('dashboard/', DashboardView.as_view()),
    path('dashboard/trend/', InboundOutboundTrendView.as_view()),
    path('slow-moving/', SlowMovingView.as_view()),
    path('operation-logs/', OperationLogListView.as_view()),
    path('export/stock/', ExportStockView.as_view()),
    path('export/inbound/', ExportInboundView.as_view()),
    path('export/outbound/', ExportOutboundView.as_view()),
]
