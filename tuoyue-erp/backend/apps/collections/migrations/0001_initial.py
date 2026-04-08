from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name='GlobalProduct',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('title', models.CharField(max_length=255)),
                ('source_platform', models.CharField(choices=[('tiktok_shop', 'TikTok Shop'), ('amazon', 'Amazon'), ('shopee', 'Shopee')], max_length=32)),
                ('source_product_id', models.CharField(blank=True, max_length=128)),
                ('category_name', models.CharField(blank=True, max_length=128)),
                ('price', models.DecimalField(decimal_places=2, default=0, max_digits=10)),
                ('currency', models.CharField(default='CNY', max_length=16)),
                ('status', models.CharField(default='draft', max_length=32)),
            ],
            options={'ordering': ['-updated_at']},
        ),
        migrations.CreateModel(
            name='ScrapingTask',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('platform', models.CharField(max_length=32)),
                ('keyword', models.CharField(max_length=255)),
                ('status', models.CharField(choices=[('running', '采集中'), ('pending_clean', '待清洗'), ('completed', '已完成')], default='running', max_length=32)),
                ('collected_count', models.PositiveIntegerField(default=0)),
                ('pending_count', models.PositiveIntegerField(default=0)),
                ('started_at', models.DateTimeField(blank=True, null=True)),
                ('finished_at', models.DateTimeField(blank=True, null=True)),
            ],
            options={'ordering': ['-updated_at']},
        ),
        migrations.CreateModel(
            name='CaptureTask',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user_id', models.BigIntegerField()),
                ('raw_url', models.TextField()),
                ('custom_title', models.CharField(blank=True, max_length=255)),
                ('platform', models.CharField(max_length=64)),
                ('mode', models.CharField(choices=[('claim', '认领'), ('publish', '发布')], default='claim', max_length=16)),
                ('status', models.CharField(choices=[('pending', '待处理'), ('processing', '采集中'), ('success', '成功'), ('failed', '失败')], default='pending', max_length=16)),
                ('product_id', models.CharField(blank=True, max_length=64)),
                ('progress', models.PositiveIntegerField(default=0)),
                ('error_message', models.CharField(blank=True, max_length=255)),
            ],
            options={'ordering': ['-created_at']},
        ),
    ]
