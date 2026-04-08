from rest_framework import serializers

from .models import OrderMain


class OrderMainDetailSerializer(serializers.ModelSerializer):
    orderNo = serializers.CharField(source='order_no')
    status = serializers.SerializerMethodField()
    amount = serializers.SerializerMethodField()
    skuCount = serializers.IntegerField(source='sku_count')
    createdAt = serializers.DateTimeField(source='placed_at', format='%Y-%m-%d %H:%M', allow_null=True)
    updatedAt = serializers.DateTimeField(source='updated_at', format='%Y-%m-%d %H:%M')
    receiverName = serializers.CharField(source='receiver_name')

    class Meta:
        model = OrderMain
        fields = [
            'orderNo',
            'platform',
            'shop',
            'status',
            'amount',
            'skuCount',
            'receiverName',
            'createdAt',
            'updatedAt',
        ]

    def get_status(self, obj: OrderMain) -> str:
        return obj.get_status_display()

    def get_amount(self, obj: OrderMain) -> str:
        return f'￥{obj.total_amount:.2f}'
