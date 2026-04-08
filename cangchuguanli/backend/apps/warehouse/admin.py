from django.contrib import admin
from .models import Warehouse, WarehouseLocation


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ('code', 'name')


@admin.register(WarehouseLocation)
class WarehouseLocationAdmin(admin.ModelAdmin):
    list_display = ('code', 'warehouse', 'area', 'shelf', 'level')
    list_filter = ('warehouse',)
