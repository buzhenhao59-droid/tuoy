from rest_framework import serializers
from decimal import Decimal
from django.db.models import Sum
from .models import Stock, StockLedger, InboundOrder, InboundOrderItem, OutboundOrder, OutboundOrderItem, OperationLog
from apps.warehouse_items.models import Item
from apps.warehouse_warehouse.models import WarehouseLocation


class StockLedgerSerializer(serializers.ModelSerializer):
    item_code = serializers.CharField(source='item.code', read_only=True)
    item_name = serializers.CharField(source='item.name', read_only=True)
    location_code = serializers.CharField(source='location.code', read_only=True, allow_null=True)
    operator_name = serializers.CharField(source='operator.username', read_only=True, allow_null=True)

    class Meta:
        model = StockLedger
        fields = (
            'id', 'item', 'item_code', 'item_name', 'location', 'location_code',
            'change_type', 'quantity_before', 'quantity_change', 'quantity_after',
            'operator', 'operator_name', 'remark', 'created_at', 'ref_order_type', 'ref_order_id'
        )


class StockSerializer(serializers.ModelSerializer):
    item_code = serializers.CharField(source='item.code', read_only=True)
    item_name = serializers.CharField(source='item.name', read_only=True)
    location_code = serializers.CharField(source='location.code', read_only=True)

    class Meta:
        model = Stock
        fields = ('id', 'item', 'item_code', 'item_name', 'location', 'location_code', 'quantity', 'updated_at')


class InboundOrderItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.code', read_only=True)
    location_code = serializers.CharField(source='location.code', read_only=True)

    class Meta:
        model = InboundOrderItem
        fields = ('id', 'item', 'item_code', 'item_name', 'location', 'location_code', 'quantity')


class InboundOrderSerializer(serializers.ModelSerializer):
    items = InboundOrderItemSerializer(many=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)
    creator_name = serializers.CharField(source='creator.username', read_only=True, allow_null=True)

    class Meta:
        model = InboundOrder
        fields = (
            'id', 'order_no', 'supplier', 'supplier_name', 'status', 'items',
            'creator', 'creator_name', 'remark', 'created_at', 'approved_at', 'approver'
        )
        read_only_fields = ('order_no', 'creator', 'approved_at', 'approver')

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        if not items_data:
            raise serializers.ValidationError({'items': '至少需要一条明细'})
        order = InboundOrder.objects.create(**validated_data)
        for d in items_data:
            InboundOrderItem.objects.create(order=order, **d)
        return order

    def update(self, instance, validated_data):
        if instance.status != InboundOrder.STATUS_PENDING:
            raise serializers.ValidationError('已审核的单据不能修改')
        items_data = validated_data.pop('items', None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()
        if items_data is not None:
            instance.items.all().delete()
            for d in items_data:
                InboundOrderItem.objects.create(order=instance, **d)
        return instance


class OutboundOrderItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.code', read_only=True)
    location_code = serializers.CharField(source='location.code', read_only=True)

    class Meta:
        model = OutboundOrderItem
        fields = ('id', 'item', 'item_code', 'item_name', 'location', 'location_code', 'quantity')


class OperationLogSerializer(serializers.ModelSerializer):
    operator_name = serializers.CharField(source='operator.username', read_only=True, allow_null=True)

    class Meta:
        model = OperationLog
        fields = ('id', 'operator', 'operator_name', 'action', 'model_name', 'object_id', 'description', 'created_at')


class OutboundOrderSerializer(serializers.ModelSerializer):
    items = OutboundOrderItemSerializer(many=True)
    creator_name = serializers.CharField(source='creator.username', read_only=True, allow_null=True)

    class Meta:
        model = OutboundOrder
        fields = (
            'id', 'order_no', 'customer', 'status', 'items',
            'creator', 'creator_name', 'remark', 'created_at', 'approved_at', 'approver'
        )
        read_only_fields = ('order_no', 'creator', 'approved_at', 'approver')

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError('至少需要一条明细')
        for line in value:
            item = line.get('item')
            location = line.get('location')
            qty = line.get('quantity') or 0
            if not item or not location or qty <= 0:
                continue
            item_id = item.id if hasattr(item, 'id') else item
            loc_id = location.id if hasattr(location, 'id') else location
            from apps.warehouse_items.models import Item
            from apps.warehouse_warehouse.models import WarehouseLocation
            it = Item.objects.get(pk=item_id) if isinstance(item_id, int) else item
            loc = WarehouseLocation.objects.get(pk=loc_id) if isinstance(loc_id, int) else location
            stock = Stock.objects.filter(item=it, location=loc).first()
            avail = stock.quantity if stock else Decimal('0')
            if avail < Decimal(str(qty)):
                raise serializers.ValidationError(
                    f'物品 {it.code} 在库位 {loc.code} 库存不足，当前 {avail}，需要 {qty}'
                )
        return value

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = OutboundOrder.objects.create(**validated_data)
        for d in items_data:
            OutboundOrderItem.objects.create(order=order, **d)
        return order

    def update(self, instance, validated_data):
        if instance.status != OutboundOrder.STATUS_PENDING:
            raise serializers.ValidationError('已审核的单据不能修改')
        items_data = validated_data.pop('items', None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()
        if items_data is not None:
            instance.items.all().delete()
            for d in items_data:
                OutboundOrderItem.objects.create(order=instance, **d)
        return instance
