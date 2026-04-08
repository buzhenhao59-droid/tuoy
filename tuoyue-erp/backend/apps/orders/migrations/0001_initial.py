from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name='OrderMain',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('order_no', models.CharField(max_length=64, unique=True)),
                ('platform', models.CharField(max_length=32)),
                ('shop', models.CharField(max_length=128)),
                ('status', models.CharField(choices=[('waiting_assign', '待分配'), ('waiting_ship', '待发货'), ('abnormal', '异常单'), ('completed', '已完成')], default='waiting_assign', max_length=32)),
                ('total_amount', models.DecimalField(decimal_places=2, default=0, max_digits=10)),
                ('sku_count', models.PositiveIntegerField(default=1)),
                ('receiver_name', models.CharField(blank=True, max_length=128)),
                ('placed_at', models.DateTimeField(blank=True, null=True)),
            ],
            options={'ordering': ['-placed_at', '-updated_at']},
        ),
    ]
