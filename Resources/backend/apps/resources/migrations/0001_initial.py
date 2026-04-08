from django.db import migrations, models
import apps.resources.models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ResourceAsset",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "kind",
                    models.CharField(
                        choices=[("image", "图片"), ("video", "视频"), ("template", "模板"), ("file", "文件")],
                        default="file",
                        max_length=16,
                    ),
                ),
                ("name", models.CharField(blank=True, default="", max_length=255)),
                ("file", models.FileField(upload_to=apps.resources.models.upload_to)),
                ("size", models.BigIntegerField(default=0)),
                ("content_type", models.CharField(blank=True, default="", max_length=128)),
                ("uploader", models.CharField(blank=True, default="", max_length=64)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "db_table": "resources_assets",
                "ordering": ["-created_at"],
            },
        ),
    ]

