from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("resources", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="resourceasset",
            name="platform_code",
            field=models.CharField(blank=True, default="", max_length=32),
        ),
        migrations.AddField(
            model_name="resourceasset",
            name="shop_id",
            field=models.CharField(blank=True, default="", max_length=64),
        ),
    ]

