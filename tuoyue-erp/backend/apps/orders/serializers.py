from rest_framework import serializers

from .models import LogisticsChannel, OrderItem, OrderMain, Platform, PrintTemplate, Shop


class PlatformSerializer(serializers.ModelSerializer):
    class Meta:
        model = Platform
        fields = ['id', 'code', 'name', 'is_active']


class ShopSerializer(serializers.ModelSerializer):
    platform = serializers.CharField(source='platform.name', read_only=True)
    platform_id = serializers.IntegerField(source='platform.id', read_only=True)

    class Meta:
        model = Shop
        fields = ['id', 'platform', 'platform_id', 'name', 'is_active']


class LogisticsChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = LogisticsChannel
        fields = ['id', 'name', 'provider', 'code', 'is_active']


class PrintTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrintTemplate
        fields = ['id', 'name', 'is_active', 'template_html']


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'sku', 'name', 'qty', 'price', 'image']


class OrderMainListSerializer(serializers.ModelSerializer):
    platform = serializers.CharField(source='platform.name', read_only=True)
    shop_name = serializers.CharField(source='shop.name', read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = OrderMain
        fields = [
            'id',
            'order_no',
            'external_order_no',
            'status',
            'platform',
            'shop_name',
            'recipient_name',
            'recipient_phone',
            'currency',
            'total_amount',
            'logistics_no',
            'tracking_no',
            'ordered_at',
            'items',
        ]


class OrderMainDetailSerializer(serializers.ModelSerializer):
    platform = serializers.CharField(source='platform.name', read_only=True)
    shop_name = serializers.CharField(source='shop.name', read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = OrderMain
        fields = [
            'id',
            'order_no',
            'external_order_no',
            'status',
            'platform',
            'shop_name',
            'recipient_name',
            'recipient_phone',
            'address',
            'currency',
            'total_amount',
            'logistics_no',
            'tracking_no',
            'remark',
            'ordered_at',
            'items',
        ]
