from django.db import models

from apps.core.models import TimeStampedModel


class Platform(models.Model):
    code = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=64)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Shop(models.Model):
    platform = models.ForeignKey(Platform, on_delete=models.PROTECT, related_name='shops')
    name = models.CharField(max_length=64)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = [('platform', 'name')]

    def __str__(self):
        return self.name


class LogisticsChannel(models.Model):
    name = models.CharField(max_length=64)
    provider = models.CharField(max_length=64, blank=True, default='')
    code = models.CharField(max_length=32, unique=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class PrintTemplate(models.Model):
    name = models.CharField(max_length=64, unique=True)
    is_active = models.BooleanField(default=True)
    template_html = models.TextField(default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class OrderMain(TimeStampedModel):
    STATUS_CHOICES = [
        ('pending', '待处理'),
        ('to_print', '待打单'),
        ('shipping', '交运平台'),
        ('shipped', '已发货'),
        ('voided', '已撤置'),
    ]

    order_no = models.CharField(max_length=64, unique=True)
    external_order_no = models.CharField(max_length=64, blank=True, default='')
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='pending')
    platform = models.ForeignKey(Platform, on_delete=models.PROTECT, related_name='orders')
    shop = models.ForeignKey(Shop, on_delete=models.PROTECT, related_name='orders')
    recipient_name = models.CharField(max_length=64)
    recipient_phone = models.CharField(max_length=32, blank=True, default='')
    address = models.CharField(max_length=255, blank=True, default='')
    currency = models.CharField(max_length=8, default='CNY')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    logistics_no = models.CharField(max_length=64, blank=True, default='')
    tracking_no = models.CharField(max_length=64, blank=True, default='')
    logistics_channel = models.ForeignKey(
        LogisticsChannel, on_delete=models.PROTECT, null=True, blank=True, related_name='orders'
    )
    sku_count = models.PositiveIntegerField(default=1)
    ordered_at = models.DateTimeField(null=True, blank=True)
    is_manual = models.BooleanField(default=False)
    remark = models.CharField(max_length=255, blank=True, default='')

    class Meta:
        ordering = ['-ordered_at', '-updated_at']

    def __str__(self) -> str:
        return self.order_no


class OrderItem(models.Model):
    order = models.ForeignKey(OrderMain, on_delete=models.CASCADE, related_name='items')
    sku = models.CharField(max_length=64)
    name = models.CharField(max_length=128)
    qty = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    image = models.URLField(blank=True, default='')

    def __str__(self):
        return f'{self.order.order_no}:{self.sku}'
