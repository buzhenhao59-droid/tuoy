from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Warehouse",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("code", models.CharField(max_length=32, unique=True)),
                ("name", models.CharField(max_length=64)),
            ],
            options={
                "db_table": "warehouses",
                "verbose_name": "仓库",
                "verbose_name_plural": "仓库",
            },
        ),
        migrations.CreateModel(
            name="WarehouseLocation",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("area", models.CharField(max_length=32)),
                ("shelf", models.CharField(max_length=32)),
                ("level", models.CharField(max_length=16)),
                ("code", models.CharField(blank=True, help_text="如 A-01-02-03，可留空自动生成", max_length=64, unique=True)),
                (
                    "warehouse",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="locations",
                        to="warehouse_warehouse.warehouse",
                    ),
                ),
            ],
            options={
                "db_table": "warehouse_locations",
                "verbose_name": "库位",
                "verbose_name_plural": "库位",
                "unique_together": {("warehouse", "area", "shelf", "level")},
            },
        ),
    ]

