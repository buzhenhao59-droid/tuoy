from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db.models import Sum

from apps.warehouse_items.models import Item
from apps.warehouse_inventory.models import Stock


class Command(BaseCommand):
    help = '扫描仓储隔离模块中的低库存并输出补货建议'

    def handle(self, *args, **options):
        low_items = []
        for item in Item.objects.filter(min_stock__gt=0).only('id', 'code', 'name', 'min_stock'):
            current = Stock.objects.filter(item=item).aggregate(total=Sum('quantity'))['total'] or Decimal('0')
            if current < item.min_stock:
                low_items.append({
                    'code': item.code,
                    'name': item.name,
                    'current': current,
                    'min_stock': item.min_stock,
                })

        if not low_items:
            self.stdout.write(self.style.SUCCESS('无低库存预警'))
            return

        for item in low_items:
            self.stdout.write(
                f"低库存: {item['code']} {item['name']} 当前{item['current']} 警戒线{item['min_stock']}"
            )

        self.stdout.write(self.style.WARNING(f'共 {len(low_items)} 个物品低于警戒线'))
