from django.db import models

from apps.core.models import TimeStampedModel


class PlatformAuth(TimeStampedModel):
    PLATFORM_CHOICES = [
        ('tiktok_shop', 'TikTok Shop'),
        ('amazon', 'Amazon'),
        ('shopee', 'Shopee'),
    ]

    STATUS_CHOICES = [
        ('active', '有效'),
        ('expired', '已过期'),
        ('pending', '待验证'),
    ]

    platform = models.CharField(max_length=32, choices=PLATFORM_CHOICES)
    account_name = models.CharField(max_length=128)
    shop_name = models.CharField(max_length=128)
    region = models.CharField(max_length=64, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='pending')
    expires_at = models.DateTimeField(null=True, blank=True)
    access_key = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['platform', 'shop_name']

    def __str__(self) -> str:
        return f'{self.get_platform_display()} - {self.shop_name}'
