from django.db import models

from apps.core.models import TimeStampedModel
from .capture_models import CaptureTask


class GlobalProduct(TimeStampedModel):
    SOURCE_CHOICES = [
        ('tiktok_shop', 'TikTok Shop'),
        ('amazon', 'Amazon'),
        ('shopee', 'Shopee'),
    ]

    title = models.CharField(max_length=255)
    source_platform = models.CharField(max_length=32, choices=SOURCE_CHOICES)
    source_product_id = models.CharField(max_length=128, blank=True)
    category_name = models.CharField(max_length=128, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    currency = models.CharField(max_length=16, default='CNY')
    status = models.CharField(max_length=32, default='draft')

    class Meta:
        ordering = ['-updated_at']

    def __str__(self) -> str:
        return self.title


class ScrapingTask(TimeStampedModel):
    STATUS_CHOICES = [
        ('running', '采集中'),
        ('pending_clean', '待清洗'),
        ('completed', '已完成'),
    ]

    platform = models.CharField(max_length=32)
    keyword = models.CharField(max_length=255)
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='running')
    collected_count = models.PositiveIntegerField(default=0)
    pending_count = models.PositiveIntegerField(default=0)
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self) -> str:
        return f'{self.platform} - {self.keyword}'
