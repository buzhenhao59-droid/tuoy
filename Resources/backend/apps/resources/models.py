import os

from django.db import models


def upload_to(instance: "ResourceAsset", filename: str):
    kind = instance.kind or ResourceAsset.KIND_FILE
    return os.path.join("resources", kind, filename)


class ResourceAsset(models.Model):
    KIND_IMAGE = "image"
    KIND_VIDEO = "video"
    KIND_TEMPLATE = "template"
    KIND_FILE = "file"

    KIND_CHOICES = (
        (KIND_IMAGE, "图片"),
        (KIND_VIDEO, "视频"),
        (KIND_TEMPLATE, "模板"),
        (KIND_FILE, "文件"),
    )

    kind = models.CharField(max_length=16, choices=KIND_CHOICES, default=KIND_FILE)
    platform_code = models.CharField(max_length=32, default="", blank=True)
    shop_id = models.CharField(max_length=64, default="", blank=True)
    name = models.CharField(max_length=255, default="", blank=True)
    file = models.FileField(upload_to=upload_to)
    size = models.BigIntegerField(default=0)
    content_type = models.CharField(max_length=128, default="", blank=True)
    uploader = models.CharField(max_length=64, default="", blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "resources_assets"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.kind}:{self.name or self.file.name}"
