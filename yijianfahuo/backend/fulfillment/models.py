from django.db import models


class FulfillmentTask(models.Model):
    TYPE_PUBLISH = "publish"
    TYPE_SHIP = "ship"
    TYPE_CHOICES = (
        (TYPE_PUBLISH, "一键铺货"),
        (TYPE_SHIP, "一键发货"),
    )

    STATUS_PENDING = "pending"
    STATUS_RUNNING = "running"
    STATUS_SUCCESS = "success"
    STATUS_FAILED = "failed"
    STATUS_CHOICES = (
        (STATUS_PENDING, "待处理"),
        (STATUS_RUNNING, "执行中"),
        (STATUS_SUCCESS, "成功"),
        (STATUS_FAILED, "失败"),
    )

    task_type = models.CharField(max_length=16, choices=TYPE_CHOICES)
    title = models.CharField(max_length=128, default="", blank=True)
    payload = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default=STATUS_PENDING)
    result = models.JSONField(default=dict, blank=True)
    error_message = models.CharField(max_length=255, default="", blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "fulfillment_tasks"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.get_task_type_display()} {self.id}"

