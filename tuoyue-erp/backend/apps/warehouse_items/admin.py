from django.contrib import admin
from .models import ItemCategory, Supplier, Item


@admin.register(ItemCategory)
class ItemCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent', 'order')


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ('name', 'contact', 'phone')


@admin.register(Item)
class ItemAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'spec', 'unit', 'category', 'default_supplier', 'min_stock')
    list_filter = ('category',)
    search_fields = ('code', 'name')
