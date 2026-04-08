from django.db.models import Prefetch

from apps.capture_center.models import PurchaseOrder, PurchaseOrderItem


def purchase_orders_base_qs():
    return PurchaseOrder.objects.select_related("warehouse", "supplier").prefetch_related(
        Prefetch("items", queryset=PurchaseOrderItem.objects.select_related("product"))
    )

