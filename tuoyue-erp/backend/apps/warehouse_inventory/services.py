from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from .models import Stock, StockLedger, InboundOrder, InboundOrderItem, OutboundOrder, OutboundOrderItem


def generate_inbound_order_no():
    from django.utils import timezone
    t = timezone.now().strftime('%Y%m%d%H%M%S')
    cnt = InboundOrder.objects.filter(order_no__startswith=f'IN{t}').count()
    return f'IN{t}{cnt+1:04d}'


def generate_outbound_order_no():
    from django.utils import timezone
    t = timezone.now().strftime('%Y%m%d%H%M%S')
    cnt = OutboundOrder.objects.filter(order_no__startswith=f'OUT{t}').count()
    return f'OUT{t}{cnt+1:04d}'


@transaction.atomic
def approve_inbound(order_id, user):
    order = InboundOrder.objects.select_for_update().select_related().get(id=order_id)
    if order.status != InboundOrder.STATUS_PENDING:
        raise ValueError('该单已审核')
    for line in order.items.select_related('item', 'location').all():
        stock, _ = Stock.objects.select_for_update().get_or_create(
            item=line.item, location=line.location,
            defaults={'quantity': Decimal('0')}
        )
        qty_before = stock.quantity
        qty_change = line.quantity
        stock.quantity = qty_before + qty_change
        stock.save(update_fields=['quantity', 'updated_at'])
        StockLedger.objects.create(
            item=line.item, location=line.location,
            change_type=StockLedger.LEDGER_IN,
            quantity_before=qty_before, quantity_change=qty_change, quantity_after=stock.quantity,
            operator=user, ref_order_type='inbound', ref_order_id=order.id,
        )
    order.status = InboundOrder.STATUS_APPROVED
    order.approver = user
    order.approved_at = timezone.now()
    order.save(update_fields=['status', 'approver', 'approved_at'])
    return order


@transaction.atomic
def approve_outbound(order_id, user):
    order = OutboundOrder.objects.select_for_update().get(id=order_id)
    if order.status != OutboundOrder.STATUS_PENDING:
        raise ValueError('该单已审核')
    for line in order.items.select_related('item', 'location').all():
        stock = Stock.objects.select_for_update().get(item=line.item, location=line.location)
        if stock.quantity < line.quantity:
            raise ValueError(f'物品 {line.item.code} 在库位 {line.location.code} 库存不足，当前 {stock.quantity}，需要 {line.quantity}')
        qty_before = stock.quantity
        qty_change = -line.quantity
        stock.quantity = qty_before - line.quantity
        stock.save(update_fields=['quantity', 'updated_at'])
        StockLedger.objects.create(
            item=line.item, location=line.location,
            change_type=StockLedger.LEDGER_OUT,
            quantity_before=qty_before, quantity_change=qty_change, quantity_after=stock.quantity,
            operator=user, ref_order_type='outbound', ref_order_id=order.id,
        )
    order.status = OutboundOrder.STATUS_APPROVED
    order.approver = user
    order.approved_at = timezone.now()
    order.save(update_fields=['status', 'approver', 'approved_at'])
    return order
