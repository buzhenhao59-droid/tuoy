from django.http import HttpResponse
from rest_framework.views import APIView
from django.db.models import Sum
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment
from apps.warehouse_users.permissions import ReadOnlyUnlessStaff
from .models import Stock, StockLedger, InboundOrder, OutboundOrder
from apps.warehouse_items.models import Item


def excel_response(wb, filename):
    from io import BytesIO
    buf = BytesIO()
    wb.save(buf)
    buf.seek(0)
    res = HttpResponse(buf.getvalue(), content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res['Content-Disposition'] = f'attachment; filename="{filename}"'
    return res


class ExportStockView(APIView):
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        qs = Stock.objects.select_related('item', 'location').filter(quantity__gt=0).order_by('item__code', 'location__code')
        wb = Workbook()
        ws = wb.active
        ws.title = '库存列表'
        headers = ['物品编码', '物品名称', '库位', '数量']
        for col, h in enumerate(headers, 1):
            ws.cell(1, col, h)
            ws.cell(1, col).font = Font(bold=True)
        for row, s in enumerate(qs, 2):
            ws.cell(row, 1, s.item.code)
            ws.cell(row, 2, s.item.name)
            ws.cell(row, 3, s.location.code)
            ws.cell(row, 4, float(s.quantity))
        return excel_response(wb, 'stock.xlsx')


class ExportInboundView(APIView):
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        qs = InboundOrder.objects.select_related('supplier', 'creator').prefetch_related('items__item', 'items__location').order_by('-created_at')[:5000]
        wb = Workbook()
        ws = wb.active
        ws.title = '入库记录'
        headers = ['入库单号', '供应商', '状态', '创建人', '创建时间', '物品编码', '物品名称', '库位', '数量']
        for col, h in enumerate(headers, 1):
            ws.cell(1, col, h)
            ws.cell(1, col).font = Font(bold=True)
        row = 2
        for order in qs:
            for line in order.items.all():
                ws.cell(row, 1, order.order_no)
                ws.cell(row, 2, order.supplier.name)
                ws.cell(row, 3, order.get_status_display())
                ws.cell(row, 4, order.creator.username if order.creator else '')
                ws.cell(row, 5, order.created_at.strftime('%Y-%m-%d %H:%M') if order.created_at else '')
                ws.cell(row, 6, line.item.code)
                ws.cell(row, 7, line.item.name)
                ws.cell(row, 8, line.location.code)
                ws.cell(row, 9, float(line.quantity))
                row += 1
        return excel_response(wb, 'inbound.xlsx')


class ExportOutboundView(APIView):
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        qs = OutboundOrder.objects.select_related('creator').prefetch_related('items__item', 'items__location').order_by('-created_at')[:5000]
        wb = Workbook()
        ws = wb.active
        ws.title = '出库记录'
        headers = ['出库单号', '客户/部门', '状态', '创建人', '创建时间', '物品编码', '物品名称', '库位', '数量']
        for col, h in enumerate(headers, 1):
            ws.cell(1, col, h)
            ws.cell(1, col).font = Font(bold=True)
        row = 2
        for order in qs:
            for line in order.items.all():
                ws.cell(row, 1, order.order_no)
                ws.cell(row, 2, order.customer)
                ws.cell(row, 3, order.get_status_display())
                ws.cell(row, 4, order.creator.username if order.creator else '')
                ws.cell(row, 5, order.created_at.strftime('%Y-%m-%d %H:%M') if order.created_at else '')
                ws.cell(row, 6, line.item.code)
                ws.cell(row, 7, line.item.name)
                ws.cell(row, 8, line.location.code)
                ws.cell(row, 9, float(line.quantity))
                row += 1
        return excel_response(wb, 'outbound.xlsx')
