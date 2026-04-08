import io
import qrcode
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.users.permissions import ReadOnlyUnlessStaff
from .models import Item


class ItemBarcodeView(APIView):
    """生成物品条形码（用于PDA扫码）"""
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request, pk):
        try:
            item = Item.objects.get(pk=pk)
        except Item.DoesNotExist:
            return Response({'code': 404, 'message': '物品不存在'}, status=404)
        try:
            import barcode
            from barcode.writer import ImageWriter
            code128 = barcode.get_barcode_class('code128')
            writer = ImageWriter()
            buf = io.BytesIO()
            code128(item.code, writer=writer).write(buf, options={'write_text': False})
            buf.seek(0)
            return HttpResponse(buf.getvalue(), content_type='image/png')
        except Exception as e:
            return Response({'code': 500, 'message': str(e)}, status=500)


class ItemQRCodeView(APIView):
    """生成物品二维码"""
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request, pk):
        try:
            item = Item.objects.get(pk=pk)
        except Item.DoesNotExist:
            return Response({'code': 404, 'message': '物品不存在'}, status=404)
        buf = io.BytesIO()
        qr = qrcode.QRCode(version=1, box_size=6, border=2)
        qr.add_data(item.code)
        qr.make(fit=True)
        img = qr.make_image(fill_color='black', back_color='white')
        img.save(buf, format='PNG')
        buf.seek(0)
        return HttpResponse(buf.getvalue(), content_type='image/png')
