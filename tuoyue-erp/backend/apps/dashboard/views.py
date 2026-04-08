from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def dashboard_overview(_request):
    return Response(
        {
            'metrics': [
                {'label': '今日支付订单', 'value': '1,286', 'hint': '较昨日 +12.4%'},
                {'label': '待审核商品', 'value': '342', 'hint': '采集链路稳定'},
                {'label': '异常订单', 'value': '18', 'hint': '需 30 分钟内处理'},
                {'label': '库存预警 SKU', 'value': '57', 'hint': '低于安全库存'},
            ],
            'trend': [120, 132, 141, 155, 162, 174, 168],
            'todos': [
                '补齐 TikTok Shop 产品采集字段映射',
                '处理待拆单订单 6 条',
                '确认低库存商品补货计划',
                '同步平台授权过期提醒策略',
            ],
        }
    )
