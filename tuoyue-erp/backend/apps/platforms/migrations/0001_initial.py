from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name='PlatformAuth',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('platform', models.CharField(choices=[('tiktok_shop', 'TikTok Shop'), ('amazon', 'Amazon'), ('shopee', 'Shopee')], max_length=32)),
                ('account_name', models.CharField(max_length=128)),
                ('shop_name', models.CharField(max_length=128)),
                ('region', models.CharField(blank=True, max_length=64)),
                ('status', models.CharField(choices=[('active', '有效'), ('expired', '已过期'), ('pending', '待验证')], default='pending', max_length=16)),
                ('expires_at', models.DateTimeField(blank=True, null=True)),
                ('access_key', models.CharField(blank=True, max_length=255)),
            ],
            options={'ordering': ['platform', 'shop_name']},
        ),
    ]
