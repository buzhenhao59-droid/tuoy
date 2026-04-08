from django.db import models


class ItemCategory(models.Model):
    """多级物品分类：大类-小类-SKU"""
    name = models.CharField(max_length=64)
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='children')
    order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = 'item_categories'
        verbose_name = '物品分类'
        verbose_name_plural = '物品分类'
        ordering = ['order', 'id']

    def __str__(self):
        return self.name


class Supplier(models.Model):
    """供应商"""
    name = models.CharField(max_length=128)
    contact = models.CharField(max_length=64, blank=True)
    phone = models.CharField(max_length=32, blank=True)
    address = models.CharField(max_length=256, blank=True)

    class Meta:
        db_table = 'suppliers'
        verbose_name = '供应商'
        verbose_name_plural = '供应商'

    def __str__(self):
        return self.name


class Item(models.Model):
    """物品档案"""
    code = models.CharField(max_length=64, unique=True, verbose_name='物品编码')
    name = models.CharField(max_length=128)
    spec = models.CharField(max_length=128, blank=True, verbose_name='规格型号')
    unit = models.CharField(max_length=16, default='个')
    category = models.ForeignKey(ItemCategory, null=True, blank=True, on_delete=models.SET_NULL, related_name='items')
    default_supplier = models.ForeignKey(Supplier, null=True, blank=True, on_delete=models.SET_NULL, related_name='items')
    image = models.ImageField(upload_to='items/', blank=True, null=True)
    min_stock = models.DecimalField(max_digits=12, decimal_places=2, default=0, verbose_name='最低库存警戒线')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'items'
        verbose_name = '物品'
        verbose_name_plural = '物品'

    def __str__(self):
        return f'{self.code} - {self.name}'
