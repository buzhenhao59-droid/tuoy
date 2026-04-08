from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.warehouse_inventory.models import InboundOrder, InboundOrderItem, OutboundOrder, OutboundOrderItem
from apps.warehouse_inventory.services import approve_inbound, approve_outbound
from apps.warehouse_items.models import Item, ItemCategory, Supplier
from apps.warehouse_warehouse.models import Warehouse, WarehouseLocation

User = get_user_model()


class Command(BaseCommand):
    help = '初始化仓储演示数据（依赖物品/仓库/库存相关表已迁移）'

    def handle(self, *args, **options):
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@example.com',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'is_active': True,
            },
        )
        if created or not admin.check_password('123456'):
            admin.set_password('123456')
            admin.role = 'admin'
            admin.is_staff = True
            admin.is_superuser = True
            admin.is_active = True
            admin.save()

        category, _ = ItemCategory.objects.get_or_create(name='演示分类', parent=None, defaults={'order': 1})
        supplier, _ = Supplier.objects.get_or_create(
            name='默认供应商',
            defaults={'contact': '张三', 'phone': '13800138000', 'address': '深圳仓储园 A 栋'},
        )

        warehouse, _ = Warehouse.objects.get_or_create(code='WH-A', defaults={'name': '深圳主仓'})
        location_a, _ = WarehouseLocation.objects.get_or_create(
            warehouse=warehouse,
            area='A',
            shelf='01',
            level='01',
            defaults={'code': 'WH-A-A-01-01'},
        )
        location_b, _ = WarehouseLocation.objects.get_or_create(
            warehouse=warehouse,
            area='A',
            shelf='01',
            level='02',
            defaults={'code': 'WH-A-A-01-02'},
        )

        item1, _ = Item.objects.get_or_create(
            code='SKU-DEMO-001',
            defaults={
                'name': '演示蓝牙耳机',
                'spec': '标准版',
                'unit': '件',
                'category': category,
                'default_supplier': supplier,
                'min_stock': Decimal('20'),
            },
        )
        item2, _ = Item.objects.get_or_create(
            code='SKU-DEMO-002',
            defaults={
                'name': '演示手机支架',
                'spec': '黑色',
                'unit': '件',
                'category': category,
                'default_supplier': supplier,
                'min_stock': Decimal('10'),
            },
        )

        if not InboundOrder.objects.exists():
            inbound = InboundOrder.objects.create(
                order_no='INDEMO0001',
                supplier=supplier,
                creator=admin,
                remark='演示初始化入库单',
            )
            InboundOrderItem.objects.create(order=inbound, item=item1, location=location_a, quantity=Decimal('50'))
            InboundOrderItem.objects.create(order=inbound, item=item2, location=location_b, quantity=Decimal('30'))
            approve_inbound(inbound.id, admin)

        if not OutboundOrder.objects.exists():
            outbound = OutboundOrder.objects.create(
                order_no='OUTDEMO0001',
                customer='演示客户',
                creator=admin,
                remark='演示初始化出库单',
            )
            OutboundOrderItem.objects.create(order=outbound, item=item1, location=location_a, quantity=Decimal('8'))
            approve_outbound(outbound.id, admin)

        self.stdout.write(self.style.SUCCESS('仓储演示数据已初始化：admin / 123456'))

