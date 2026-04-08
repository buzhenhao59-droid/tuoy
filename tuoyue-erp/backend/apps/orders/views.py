from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import LogisticsChannel, OrderMain, Platform, PrintTemplate, Shop
from .serializers import (
    LogisticsChannelSerializer,
    OrderMainDetailSerializer,
    OrderMainListSerializer,
    PlatformSerializer,
    PrintTemplateSerializer,
    ShopSerializer,
)


def _serialize_order(item: OrderMain):
    return OrderMainDetailSerializer(item).data


@api_view(['GET'])
def meta(request):
    return Response(
        {
            'platforms': PlatformSerializer(Platform.objects.filter(is_active=True), many=True).data,
            'shops': ShopSerializer(Shop.objects.filter(is_active=True), many=True).data,
            'logistics_channels': LogisticsChannelSerializer(LogisticsChannel.objects.filter(is_active=True), many=True).data,
            'print_templates': PrintTemplateSerializer(PrintTemplate.objects.filter(is_active=True), many=True).data,
        }
    )


@api_view(['GET'])
def counts(request):
    queryset = OrderMain.objects.all()
    platform = request.query_params.get('platform')
    shop_id = request.query_params.get('shopId')
    keyword = request.query_params.get('keyword')

    if platform and platform != 'all':
        queryset = queryset.filter(platform__code=platform)
    if shop_id:
        queryset = queryset.filter(shop_id=shop_id)
    if keyword:
        queryset = queryset.filter(
            Q(order_no__icontains=keyword)
            | Q(external_order_no__icontains=keyword)
            | Q(logistics_no__icontains=keyword)
            | Q(tracking_no__icontains=keyword)
            | Q(recipient_name__icontains=keyword)
        )

    return Response(
        {
            'counts': queryset.aggregate(
                pending=Count('id', filter=Q(status='pending')),
                to_print=Count('id', filter=Q(status='to_print')),
                shipping=Count('id', filter=Q(status='shipping')),
                shipped=Count('id', filter=Q(status='shipped')),
                voided=Count('id', filter=Q(status='voided')),
                after_sale=Count('id'),
            )
        }
    )


@api_view(['GET'])
def order_list(request):
    queryset = OrderMain.objects.select_related('platform', 'shop').prefetch_related('items').all().order_by('-ordered_at', '-updated_at')
    status = request.query_params.get('status')
    platform = request.query_params.get('platform')
    shop_id = request.query_params.get('shopId')
    keyword = request.query_params.get('keyword')
    page = int(request.query_params.get('page', 1) or 1)
    page_size = int(request.query_params.get('pageSize', 20) or 20)

    if status:
        queryset = queryset.filter(status=status)
    if platform and platform != 'all':
        queryset = queryset.filter(platform__code=platform)
    if shop_id:
        queryset = queryset.filter(shop_id=shop_id)
    if keyword:
        queryset = queryset.filter(
            Q(order_no__icontains=keyword)
            | Q(external_order_no__icontains=keyword)
            | Q(logistics_no__icontains=keyword)
            | Q(tracking_no__icontains=keyword)
            | Q(recipient_name__icontains=keyword)
        )

    total = queryset.count()
    start = (page - 1) * page_size
    items = queryset[start : start + page_size]
    return Response({'total': total, 'items': OrderMainListSerializer(items, many=True).data})


@api_view(['GET'])
def order_detail(request, pk: int):
    item = get_object_or_404(OrderMain.objects.select_related('platform', 'shop').prefetch_related('items'), pk=pk)
    return Response({'item': OrderMainDetailSerializer(item).data})


@api_view(['POST'])
def order_update(request, pk: int):
    item = get_object_or_404(OrderMain, pk=pk)
    status = request.data.get('status')
    if status:
        item.status = status
        item.save(update_fields=['status', 'updated_at'])
    return Response({'message': '更新成功'})


@api_view(['POST'])
def order_action(request):
    action = request.data.get('action')
    ids = request.data.get('ids', [])
    queryset = OrderMain.objects.filter(id__in=ids)

    if action == 'sync':
        return Response({'message': '已同步 20 条订单'})
    if action == 'apply_tracking':
        for item in queryset:
            if not item.tracking_no:
                item.tracking_no = f'TRK{item.id:06d}'
            if not item.logistics_no:
                item.logistics_no = f'PKG{item.id:06d}'
            if item.status == 'pending':
                item.status = 'to_print'
            item.save(update_fields=['tracking_no', 'logistics_no', 'status', 'updated_at'])
        return Response({'message': f'已申请 {queryset.count()} 条运单号'})
    if action == 'ship':
        queryset.update(status='shipped')
        return Response({'message': f'已标记 {queryset.count()} 条订单发货'})
    if action == 'void':
        queryset.update(status='voided')
        return Response({'message': f'已撤置 {queryset.count()} 条订单'})
    if action == 'print':
        template_id = request.data.get('templateId')
        template = PrintTemplate.objects.filter(id=template_id).first()
        order = queryset.first()
        html = ''
        if template and order:
            html = template.template_html
            context = {
                'order_no': order.order_no,
                'shop_name': order.shop.name,
                'recipient_name': order.recipient_name,
                'address': order.address,
                'tracking_no': order.tracking_no or '-',
            }
            for key, value in context.items():
                html = html.replace(f'{{{{{key}}}}}', str(value))
        return Response({'message': f'已生成 {queryset.count()} 条打印内容', 'html': html})

    return Response({'message': '未执行任何操作'})


@api_view(['POST'])
def scan(request):
    code = str(request.data.get('code', '')).strip()
    mark_shipped = bool(request.data.get('markShipped', True))
    item = OrderMain.objects.select_related('platform', 'shop').prefetch_related('items').filter(
        Q(order_no=code) | Q(logistics_no=code) | Q(tracking_no=code)
    ).first()
    if not item:
        return Response({'message': '未找到匹配订单'}, status=404)
    if mark_shipped:
        item.status = 'shipped'
        item.save(update_fields=['status', 'updated_at'])
    return Response({'message': '扫描成功', 'item': _serialize_order(item)})


@api_view(['GET'])
def shop_list(request):
    items = Shop.objects.select_related('platform').all().order_by('platform__name', 'name')
    return Response({'items': ShopSerializer(items, many=True).data})


@api_view(['POST'])
def shop_create(request):
    platform_code = request.data.get('platformCode')
    name = str(request.data.get('name', '')).strip()
    platform = get_object_or_404(Platform, code=platform_code)
    item = Shop.objects.create(platform=platform, name=name or '未命名店铺')
    return Response({'message': '创建成功', 'item': ShopSerializer(item).data})


@api_view(['POST'])
def shop_update(request, pk: int):
    item = get_object_or_404(Shop, pk=pk)
    if 'name' in request.data:
        item.name = str(request.data.get('name') or item.name)
    if 'is_active' in request.data:
        item.is_active = bool(request.data.get('is_active'))
    item.save()
    return Response({'message': '更新成功', 'item': ShopSerializer(item).data})


@api_view(['POST'])
def shop_delete(request, pk: int):
    item = get_object_or_404(Shop, pk=pk)
    item.is_active = False
    item.save(update_fields=['is_active'])
    return Response({'message': '删除成功'})


@api_view(['GET'])
def logistics_channel_list(request):
    items = LogisticsChannel.objects.all().order_by('name')
    return Response({'items': LogisticsChannelSerializer(items, many=True).data})


@api_view(['POST'])
def logistics_channel_create(request):
    item = LogisticsChannel.objects.create(
        name=str(request.data.get('name', '')).strip() or '未命名渠道',
        provider=str(request.data.get('provider', '')).strip(),
        code=str(request.data.get('code', '')).strip() or 'AUTO',
    )
    return Response({'message': '创建成功', 'item': LogisticsChannelSerializer(item).data})


@api_view(['POST'])
def logistics_channel_update(request, pk: int):
    item = get_object_or_404(LogisticsChannel, pk=pk)
    for field in ['name', 'provider', 'code']:
        if field in request.data:
            setattr(item, field, str(request.data.get(field) or getattr(item, field)))
    if 'is_active' in request.data:
        item.is_active = bool(request.data.get('is_active'))
    item.save()
    return Response({'message': '更新成功', 'item': LogisticsChannelSerializer(item).data})


@api_view(['POST'])
def logistics_channel_delete(request, pk: int):
    item = get_object_or_404(LogisticsChannel, pk=pk)
    item.is_active = False
    item.save(update_fields=['is_active'])
    return Response({'message': '删除成功'})


@api_view(['GET'])
def print_template_list(request):
    items = PrintTemplate.objects.all().order_by('name')
    return Response({'items': PrintTemplateSerializer(items, many=True).data})


@api_view(['POST'])
def print_template_create(request):
    item = PrintTemplate.objects.create(
        name=str(request.data.get('name', '')).strip() or '未命名模板',
        is_active=bool(request.data.get('is_active', True)),
        template_html=str(request.data.get('template_html', '') or ''),
    )
    return Response({'message': '创建成功', 'item': PrintTemplateSerializer(item).data})


@api_view(['POST'])
def print_template_update(request, pk: int):
    item = get_object_or_404(PrintTemplate, pk=pk)
    for field in ['name', 'template_html']:
        if field in request.data:
            setattr(item, field, str(request.data.get(field) or getattr(item, field)))
    if 'is_active' in request.data:
        item.is_active = bool(request.data.get('is_active'))
    item.save()
    return Response({'message': '更新成功', 'item': PrintTemplateSerializer(item).data})


@api_view(['POST'])
def print_template_delete(request, pk: int):
    item = get_object_or_404(PrintTemplate, pk=pk)
    item.is_active = False
    item.save(update_fields=['is_active'])
    return Response({'message': '删除成功'})
