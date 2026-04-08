from rest_framework import serializers
from .models import Warehouse, WarehouseLocation


class WarehouseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Warehouse
        fields = ('id', 'code', 'name')


class WarehouseLocationSerializer(serializers.ModelSerializer):
    warehouse_name = serializers.CharField(source='warehouse_warehouse.name', read_only=True)

    class Meta:
        model = WarehouseLocation
        fields = ('id', 'warehouse', 'warehouse_name', 'area', 'shelf', 'level', 'code')

    def validate_code(self, value):
        if value and self.instance and self.instance.code == value:
            return value
        if value and WarehouseLocation.objects.filter(code=value).exists():
            raise serializers.ValidationError('库位编码已存在')
        return value or ''
