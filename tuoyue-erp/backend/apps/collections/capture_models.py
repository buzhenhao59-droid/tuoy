from django.db import models

from apps.core.models import TimeStampedModel


class CaptureTask(TimeStampedModel):
    STATUS_CHOICES = [
        ('pending', '待处理'),
        ('processing', '采集中'),
        ('success', '成功'),
        ('failed', '失败'),
    ]

    MODE_CHOICES = [
        ('claim', '认领'),
        ('publish', '发布'),
    ]

    user_id = models.BigIntegerField()
    raw_url = models.TextField()
    custom_title = models.CharField(max_length=255, blank=True)
    platform = models.CharField(max_length=64)
    mode = models.CharField(max_length=16, choices=MODE_CHOICES, default='claim')
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default='pending')
    product_id = models.CharField(max_length=64, blank=True)
    progress = models.PositiveIntegerField(default=0)
    error_message = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f'{self.platform} - {self.raw_url[:40]}'
