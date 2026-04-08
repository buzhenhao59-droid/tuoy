from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.collections.models import ScrapingTask
from apps.inventory.models import Inventory
from apps.orders.models import OrderMain
from apps.platforms.models import PlatformAuth


class Command(BaseCommand):
    help = 'Seed demo data for Tuoyue ERP'

    def handle(self, *args, **options):
        now = timezone.now()

        PlatformAuth.objects.get_or_create(
            platform='tiktok_shop',
            account_name='tuoyue-us',
            shop_name='US-01',
            defaults={
                'region': 'US',
                'status': 'active',
                'expires_at': now + timedelta(days=30),
            },
        )
        PlatformAuth.objects.get_or_create(
            platform='shopee',
            account_name='tuoyue-sg',
            shop_name='SG-Flagship',
            defaults={
                'region': 'SG',
                'status': 'active',
                'expires_at': now + timedelta(days=45),
            },
        )

        scraping_tasks = [
            {
                'platform': 'TikTok Shop',
                'keyword': 'portable blender',
                'status': 'running',
                'collected_count': 128,
                'pending_count': 14,
            },
            {
                'platform': 'Amazon',
                'keyword': 'desk lamp',
                'status': 'pending_clean',
                'collected_count': 86,
                'pending_count': 32,
            },
            {
                'platform': 'Shopee',
                'keyword': 'storage rack',
                'status': 'completed',
                'collected_count': 214,
                'pending_count': 0,
            },
        ]

        for item in scraping_tasks:
            ScrapingTask.objects.get_or_create(
                platform=item['platform'],
                keyword=item['keyword'],
                defaults={
                    'status': item['status'],
                    'collected_count': item['collected_count'],
                    'pending_count': item['pending_count'],
                    'started_at': now - timedelta(hours=2),
                    'finished_at': now if item['status'] == 'completed' else None,
                },
            )

        orders = [
            {
                'order_no': 'TY202604030001',
                'platform': 'TikTok Shop',
                'shop': 'US-01',
                'status': 'waiting_assign',
                'total_amount': Decimal('268.00'),
                'sku_count': 3,
                'receiver_name': 'Alex',
                'placed_at': now - timedelta(minutes=55),
            },
            {
                'order_no': 'TY202604030002',
                'platform': 'Shopee',
                'shop': 'SG-Flagship',
                'status': 'waiting_ship',
                'total_amount': Decimal('521.00'),
                'sku_count': 5,
                'receiver_name': 'Chris',
                'placed_at': now - timedelta(minutes=69),
            },
            {
                'order_no': 'TY202604030003',
                'platform': 'Amazon',
                'shop': 'EU-Store',
                'status': 'abnormal',
                'total_amount': Decimal('109.00'),
                'sku_count': 1,
                'receiver_name': 'Taylor',
                'placed_at': now - timedelta(minutes=103),
            },
        ]

        for item in orders:
            OrderMain.objects.get_or_create(order_no=item['order_no'], defaults=item)

        inventories = [
            {'sku': 'SKU-BLENDER-01', 'product_name': 'Portable Blender', 'available_qty': 132, 'reserved_qty': 14, 'warning_qty': 40, 'warehouse': 'Shenzhen-A'},
            {'sku': 'SKU-LAMP-09', 'product_name': 'Desk Lamp', 'available_qty': 48, 'reserved_qty': 9, 'warning_qty': 50, 'warehouse': 'Guangzhou-B'},
        ]

        for item in inventories:
            Inventory.objects.get_or_create(sku=item['sku'], defaults=item)

        self.stdout.write(self.style.SUCCESS('Demo data seeded successfully.'))
