from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ItemCategory",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=64)),
                ("order", models.PositiveIntegerField(default=0)),
                (
                    "parent",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="children",
                        to="warehouse_items.itemcategory",
                    ),
                ),
            ],
            options={
                "db_table": "item_categories",
                "verbose_name": "物品分类",
                "verbose_name_plural": "物品分类",
                "ordering": ["order", "id"],
            },
        ),
        migrations.CreateModel(
            name="Supplier",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=128)),
                ("contact", models.CharField(blank=True, max_length=64)),
                ("phone", models.CharField(blank=True, max_length=32)),
                ("address", models.CharField(blank=True, max_length=256)),
            ],
            options={
                "db_table": "suppliers",
                "verbose_name": "供应商",
                "verbose_name_plural": "供应商",
            },
        ),
        migrations.CreateModel(
            name="Item",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("code", models.CharField(max_length=64, unique=True, verbose_name="物品编码")),
                ("name", models.CharField(max_length=128)),
                ("spec", models.CharField(blank=True, max_length=128, verbose_name="规格型号")),
                ("unit", models.CharField(default="个", max_length=16)),
                ("image", models.ImageField(blank=True, null=True, upload_to="items/")),
                ("min_stock", models.DecimalField(decimal_places=2, default=0, max_digits=12, verbose_name="最低库存警戒线")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "category",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="items",
                        to="warehouse_items.itemcategory",
                    ),
                ),
                (
                    "default_supplier",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="items",
                        to="warehouse_items.supplier",
                    ),
                ),
            ],
            options={
                "db_table": "items",
                "verbose_name": "物品",
                "verbose_name_plural": "物品",
            },
        ),
    ]

