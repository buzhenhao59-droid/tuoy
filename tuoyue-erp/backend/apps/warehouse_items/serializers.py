from rest_framework import serializers
from .models import ItemCategory, Supplier, Item


class ItemCategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = ItemCategory
        fields = ('id', 'name', 'parent', 'order', 'children')

    def get_children(self, obj):
        if obj.children.exists():
            return ItemCategorySerializer(obj.children.all(), many=True).data
        return []


class ItemCategorySimpleSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemCategory
        fields = ('id', 'name', 'parent', 'order')


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = ('id', 'name', 'contact', 'phone', 'address')


class ItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, allow_null=True)
    default_supplier_name = serializers.CharField(source='default_supplier.name', read_only=True, allow_null=True)

    class Meta:
        model = Item
        fields = (
            'id', 'code', 'name', 'spec', 'unit', 'category', 'category_name',
            'default_supplier', 'default_supplier_name', 'image', 'min_stock',
            'created_at', 'updated_at'
        )
        read_only_fields = ('created_at', 'updated_at')

    def validate_code(self, value):
        if self.instance and self.instance.code == value:
            return value
        if Item.objects.filter(code=value).exists():
            raise serializers.ValidationError('物品编码已存在')
        return value
