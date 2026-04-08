from django.db import models

from apps.core.models import TimeStampedModel


class Inventory(TimeStampedModel):
    sku = models.CharField(max_length=64, unique=True)
    product_name = models.CharField(max_length=255)
    available_qty = models.PositiveIntegerField(default=0)
    reserved_qty = models.PositiveIntegerField(default=0)
    warning_qty = models.PositiveIntegerField(default=0)
    warehouse = models.CharField(max_length=128, blank=True)

    class Meta:
        ordering = ['sku']

    def __str__(self) -> str:
        return f'{self.sku} - {self.product_name}'
