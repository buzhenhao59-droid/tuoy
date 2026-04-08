"""低库存扫描：可由 django-crontab 或外部 cron 调用 manage.py check_low_stock"""
from django.db.models import Sum
from .models import Stock
from apps.warehouse_items.models import Item


def check_low_stock():
    """扫描库存低于警戒线的物品，可在此扩展：发送通知、生成报表等"""
    result = []
    for item in Item.objects.filter(min_stock__gt=0):
        total = Stock.objects.filter(item=item).aggregate(s=Sum('quantity'))['s']
        if total is None:
            total = 0
        if total < item.min_stock:
            result.append({
                'item_id': item.id,
                'code': item.code,
                'name': item.name,
                'min_stock': float(item.min_stock),
                'current': float(total),
            })
    return result
