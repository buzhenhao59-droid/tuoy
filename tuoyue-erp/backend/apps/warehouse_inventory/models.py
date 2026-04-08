from decimal import Decimal
from django.db import models
from django.conf import settings


class Stock(models.Model):
    """库存：物品+库位 -> 数量（一个库位可存多种物品）"""
    item = models.ForeignKey('warehouse_items.Item', on_delete=models.CASCADE, related_name='stocks')
    location = models.ForeignKey('warehouse_warehouse.WarehouseLocation', on_delete=models.CASCADE, related_name='stocks')
    quantity = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal('0'))
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'stocks'
        verbose_name = '库存'
        verbose_name_plural = '库存'
        unique_together = [['item', 'location']]

    def __str__(self):
        return f'{self.item.code} @ {self.location.code}: {self.quantity}'


class StockLedger(models.Model):
    """库存变动记录表：流水账"""
    LEDGER_IN = 'in'
    LEDGER_OUT = 'out'
    TYPE_CHOICES = [(LEDGER_IN, '入库'), (LEDGER_OUT, '出库')]

    item = models.ForeignKey('warehouse_items.Item', on_delete=models.CASCADE, related_name='ledgers')
    location = models.ForeignKey('warehouse_warehouse.WarehouseLocation', on_delete=models.CASCADE, related_name='ledgers', null=True, blank=True)
    change_type = models.CharField(max_length=8, choices=TYPE_CHOICES)
    quantity_before = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal('0'))
    quantity_change = models.DecimalField(max_digits=14, decimal_places=2)
    quantity_after = models.DecimalField(max_digits=14, decimal_places=2, default=Decimal('0'))
    operator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='stock_ledgers')
    remark = models.CharField(max_length=256, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    # 关联单号便于追溯
    ref_order_type = models.CharField(max_length=16, blank=True)
    ref_order_id = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        db_table = 'stock_ledgers'
        verbose_name = '库存流水'
        verbose_name_plural = '库存流水'
        ordering = ['-created_at']


class InboundOrder(models.Model):
    """入库单"""
    STATUS_PENDING = 'pending'
    STATUS_APPROVED = 'approved'
    STATUS_CHOICES = [(STATUS_PENDING, '待审核'), (STATUS_APPROVED, '已入库')]

    order_no = models.CharField(max_length=64, unique=True)
    supplier = models.ForeignKey('warehouse_items.Supplier', on_delete=models.PROTECT, related_name='inbound_orders')
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default=STATUS_PENDING)
    creator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_inbounds')
    approver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_inbounds')
    remark = models.CharField(max_length=256, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'inbound_orders'
        verbose_name = '入库单'
        verbose_name_plural = '入库单'
        ordering = ['-created_at']


class InboundOrderItem(models.Model):
    """入库单明细"""
    order = models.ForeignKey(InboundOrder, on_delete=models.CASCADE, related_name='items')
    item = models.ForeignKey('warehouse_items.Item', on_delete=models.PROTECT, related_name='inbound_items')
    location = models.ForeignKey('warehouse_warehouse.WarehouseLocation', on_delete=models.PROTECT, related_name='inbound_items')
    quantity = models.DecimalField(max_digits=14, decimal_places=2)

    class Meta:
        db_table = 'inbound_order_items'
        unique_together = [['order', 'item', 'location']]


class OutboundOrder(models.Model):
    """出库单"""
    STATUS_PENDING = 'pending'
    STATUS_APPROVED = 'approved'
    STATUS_CHOICES = [(STATUS_PENDING, '待审核'), (STATUS_APPROVED, '已出库')]

    order_no = models.CharField(max_length=64, unique=True)
    customer = models.CharField(max_length=128, help_text='客户/部门')
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default=STATUS_PENDING)
    creator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_outbounds')
    approver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_outbounds')
    remark = models.CharField(max_length=256, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'outbound_orders'
        verbose_name = '出库单'
        verbose_name_plural = '出库单'
        ordering = ['-created_at']


class OutboundOrderItem(models.Model):
    """出库单明细：按物品+库位出库"""
    order = models.ForeignKey(OutboundOrder, on_delete=models.CASCADE, related_name='items')
    item = models.ForeignKey('warehouse_items.Item', on_delete=models.PROTECT, related_name='outbound_items')
    location = models.ForeignKey('warehouse_warehouse.WarehouseLocation', on_delete=models.PROTECT, related_name='outbound_items')
    quantity = models.DecimalField(max_digits=14, decimal_places=2)

    class Meta:
        db_table = 'outbound_order_items'


class OperationLog(models.Model):
    """操作日志：谁在什么时间做了什么"""
    ACTION_CHOICES = [
        ('create', '创建'), ('update', '修改'), ('delete', '删除'),
    ]
    operator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='operation_logs')
    action = models.CharField(max_length=16, choices=ACTION_CHOICES)
    model_name = models.CharField(max_length=64)
    object_id = models.PositiveIntegerField(null=True, blank=True)
    description = models.CharField(max_length=256)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'operation_logs'
        ordering = ['-created_at']
