from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListAPIView, ListCreateAPIView, RetrieveUpdateDestroyAPIView
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Sum, Q
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal

from config.response import success, error
from .models import Stock, StockLedger, InboundOrder, OutboundOrder, OperationLog
from .serializers import (
    StockSerializer, StockLedgerSerializer,
    InboundOrderSerializer, OutboundOrderSerializer,
    OperationLogSerializer,
)
from .services import (
    generate_inbound_order_no, generate_outbound_order_no,
    approve_inbound, approve_outbound,
)
from apps.warehouse_users.permissions import ReadOnlyUnlessStaff
from apps.warehouse_items.models import Item


class StockListView(ListAPIView):
    """库存列表：支持按物品、分类、库位筛选；可汇总按物品显示"""
    serializer_class = StockSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['item', 'location']

    def get_queryset(self):
        return Stock.objects.select_related('item', 'location').filter(quantity__gt=0).order_by('item__code', 'location__code')

    def list(self, request, *args, **kwargs):
        aggregate = request.query_params.get('aggregate') == 'item'
        if aggregate:
            # 按物品汇总库存
            qs = Stock.objects.values('item').annotate(total=Sum('quantity')).order_by('item')
            item_ids = [x['item'] for x in qs]
            items = {i.id: i for i in Item.objects.filter(id__in=item_ids)}
            data = []
            for row in qs:
                it = items.get(row['item'])
                data.append({
                    'item_id': row['item'],
                    'item_code': it.code if it else '',
                    'item_name': it.name if it else '',
                    'quantity': float(row['total']),
                })
            return Response(success({'results': data, 'count': len(data)}))
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))


class StockLedgerListView(ListAPIView):
    queryset = StockLedger.objects.select_related('item', 'location', 'operator').all().order_by('-created_at')
    serializer_class = StockLedgerSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['item', 'location', 'change_type']

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))


class InboundListCreateView(ListCreateAPIView):
    queryset = InboundOrder.objects.select_related('supplier', 'creator').prefetch_related('items').all()
    serializer_class = InboundOrderSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'supplier']

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user, order_no=generate_inbound_order_no())

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        ser = InboundOrderSerializer(data=request.data)
        if not ser.is_valid():
            return Response(error(ser.errors), status=status.HTTP_400_BAD_REQUEST)
        ser.save(creator=request.user, order_no=generate_inbound_order_no())
        return Response(success(ser.data), status=status.HTTP_201_CREATED)


class InboundDetailView(RetrieveUpdateDestroyAPIView):
    queryset = InboundOrder.objects.select_related('supplier', 'creator').prefetch_related('items__item', 'items__location')
    serializer_class = InboundOrderSerializer
    permission_classes = [ReadOnlyUnlessStaff]

    def retrieve(self, request, *args, **kwargs):
        res = super().retrieve(request, *args, **kwargs)
        return Response(success(res.data))

    def update(self, request, *args, **kwargs):
        res = super().update(request, *args, **kwargs)
        return Response(success(res.data))

    def destroy(self, request, *args, **kwargs):
        super().destroy(request, *args, **kwargs)
        return Response(success())


class InboundApproveView(APIView):
    permission_classes = [ReadOnlyUnlessStaff]

    def post(self, request, pk):
        try:
            order = approve_inbound(pk, request.user)
            return Response(success(InboundOrderSerializer(order).data))
        except InboundOrder.DoesNotExist:
            return Response(error('单据不存在', 404), status=status.HTTP_404_NOT_FOUND)
        except ValueError as e:
            return Response(error(str(e)), status=status.HTTP_400_BAD_REQUEST)


class OutboundListCreateView(ListCreateAPIView):
    queryset = OutboundOrder.objects.select_related('creator').prefetch_related('items').all()
    serializer_class = OutboundOrderSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status']

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user, order_no=generate_outbound_order_no())

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        ser = OutboundOrderSerializer(data=request.data)
        if not ser.is_valid():
            return Response(error(ser.errors), status=status.HTTP_400_BAD_REQUEST)
        ser.save(creator=request.user, order_no=generate_outbound_order_no())
        return Response(success(ser.data), status=status.HTTP_201_CREATED)


class OutboundDetailView(RetrieveUpdateDestroyAPIView):
    queryset = OutboundOrder.objects.select_related('creator').prefetch_related('items__item', 'items__location')
    serializer_class = OutboundOrderSerializer
    permission_classes = [ReadOnlyUnlessStaff]

    def retrieve(self, request, *args, **kwargs):
        res = super().retrieve(request, *args, **kwargs)
        return Response(success(res.data))

    def update(self, request, *args, **kwargs):
        res = super().update(request, *args, **kwargs)
        return Response(success(res.data))

    def destroy(self, request, *args, **kwargs):
        super().destroy(request, *args, **kwargs)
        return Response(success())


class OutboundApproveView(APIView):
    permission_classes = [ReadOnlyUnlessStaff]

    def post(self, request, pk):
        try:
            order = approve_outbound(pk, request.user)
            return Response(success(OutboundOrderSerializer(order).data))
        except OutboundOrder.DoesNotExist:
            return Response(error('单据不存在', 404), status=status.HTTP_404_NOT_FOUND)
        except ValueError as e:
            return Response(error(str(e)), status=status.HTTP_400_BAD_REQUEST)


class DashboardView(APIView):
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        today = timezone.now().date()
        today_start = timezone.make_aware(timezone.datetime.combine(today, timezone.datetime.min.time()))
        # 今日入库/出库数量（按流水汇总）
        from .models import StockLedger
        inbound_today = StockLedger.objects.filter(
            change_type=StockLedger.LEDGER_IN, created_at__gte=today_start
        ).aggregate(s=Sum('quantity_change'))['s'] or Decimal('0')
        outbound_today = StockLedger.objects.filter(
            change_type=StockLedger.LEDGER_OUT, created_at__gte=today_start
        ).aggregate(s=Sum('quantity_change'))['s'] or Decimal('0')
        outbound_today = abs(outbound_today)
        # 低库存预警：物品当前总库存 < min_stock
        low_stock = []
        for item in Item.objects.filter(min_stock__gt=0).only('id', 'code', 'name', 'min_stock'):
            total = Stock.objects.filter(item=item).aggregate(s=Sum('quantity'))['s'] or Decimal('0')
            if total < item.min_stock:
                low_stock.append({'item_id': item.id, 'code': item.code, 'name': item.name, 'min_stock': float(item.min_stock), 'current': float(total)})
        return Response(success({
            'inbound_today': float(inbound_today),
            'outbound_today': float(outbound_today),
            'low_stock_count': len(low_stock),
            'low_stock_list': low_stock[:20],
        }))


class SlowMovingView(APIView):
    """滞销品分析：过去 N 个月出库频率最低的物品"""
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        from .models import StockLedger
        from django.db.models import Count
        months = int(request.query_params.get('months', 6))
        since = timezone.now() - timedelta(days=months * 30)
        # 按物品统计出库次数
        out_agg = StockLedger.objects.filter(
            change_type=StockLedger.LEDGER_OUT, created_at__gte=since
        ).values('item').annotate(out_count=Count('id')).order_by('out_count')
        item_ids = [x['item'] for x in out_agg]
        items_map = {i.id: i for i in Item.objects.filter(id__in=item_ids)}
        data = []
        for row in out_agg:
            it = items_map.get(row['item'])
            if it:
                data.append({
                    'item_id': it.id, 'code': it.code, 'name': it.name,
                    'out_count': row['out_count'],
                })
        # 按出库次数升序（最少的最滞销）
        return Response(success({'results': data[:50], 'months': months}))


class InboundOutboundTrendView(APIView):
    """近一周入库/出库趋势"""
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        from .models import StockLedger
        end = timezone.now().date()
        start = end - timedelta(days=7)
        days = []
        in_data = []
        out_data = []
        for i in range(7, -1, -1):
            d = end - timedelta(days=i)
            days.append(d.strftime('%m-%d'))
            day_start = timezone.make_aware(timezone.datetime.combine(d, timezone.datetime.min.time()))
            day_end = day_start + timedelta(days=1)
            in_q = StockLedger.objects.filter(change_type=StockLedger.LEDGER_IN, created_at__gte=day_start, created_at__lt=day_end).aggregate(s=Sum('quantity_change'))['s'] or Decimal('0')
            out_q = StockLedger.objects.filter(change_type=StockLedger.LEDGER_OUT, created_at__gte=day_start, created_at__lt=day_end).aggregate(s=Sum('quantity_change'))['s'] or Decimal('0')
            in_data.append(float(in_q))
            out_data.append(float(abs(out_q)))
        return Response(success({'days': days, 'inbound': in_data, 'outbound': out_data}))


class OperationLogListView(ListAPIView):
    queryset = OperationLog.objects.select_related('operator').all().order_by('-created_at')
    serializer_class = OperationLogSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['model_name', 'action']

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))
