from django.db import models


class Warehouse(models.Model):
    """仓库"""
    code = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=64)

    class Meta:
        db_table = 'warehouses'
        verbose_name = '仓库'
        verbose_name_plural = '仓库'

    def __str__(self):
        return f'{self.code} - {self.name}'


class WarehouseLocation(models.Model):
    """库位：仓库-区域-货架-层数 层级结构"""
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name='locations')
    area = models.CharField(max_length=32)
    shelf = models.CharField(max_length=32)
    level = models.CharField(max_length=16)
    code = models.CharField(max_length=64, unique=True, blank=True, help_text='如 A-01-02-03，可留空自动生成')

    class Meta:
        db_table = 'warehouse_locations'
        verbose_name = '库位'
        verbose_name_plural = '库位'
        unique_together = [['warehouse', 'area', 'shelf', 'level']]

    def save(self, *args, **kwargs):
        if not self.code and self.warehouse_id:
            self.code = f'{self.warehouse.code}-{self.area}-{self.shelf}-{self.level}'
        super().save(*args, **kwargs)

    def __str__(self):
        return self.code
