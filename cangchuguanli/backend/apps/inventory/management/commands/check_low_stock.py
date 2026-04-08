from django.core.management.base import BaseCommand
from apps.inventory.tasks import check_low_stock


class Command(BaseCommand):
    help = '扫描低库存并输出补货建议'

    def handle(self, *args, **options):
        items = check_low_stock()
        if not items:
            self.stdout.write(self.style.SUCCESS('无低库存预警'))
            return
        for x in items:
            self.stdout.write(f"低库存: {x['code']} {x['name']} 当前{x['current']} 警戒线{x['min_stock']}")
        self.stdout.write(self.style.WARNING(f'共 {len(items)} 个物品低于警戒线'))
