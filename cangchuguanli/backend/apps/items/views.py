from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from config.response import success, error
from .models import ItemCategory, Supplier, Item
from .serializers import (
    ItemCategorySerializer, ItemCategorySimpleSerializer,
    SupplierSerializer, ItemSerializer,
)
from apps.users.permissions import ReadOnlyUnlessStaff


class CategoryTreeView(APIView):
    """多级分类树（仅根节点）"""
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        roots = ItemCategory.objects.filter(parent=None)
        data = ItemCategorySerializer(roots, many=True).data
        return Response(success(data))


class CategoryListCreateView(ListCreateAPIView):
    queryset = ItemCategory.objects.all().order_by('order', 'id')
    serializer_class = ItemCategorySimpleSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['parent']

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        res = super().create(request, *args, **kwargs)
        return Response(success(res.data), status=status.HTTP_201_CREATED)


class CategoryDetailView(RetrieveUpdateDestroyAPIView):
    queryset = ItemCategory.objects.all()
    serializer_class = ItemCategorySimpleSerializer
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


class SupplierListCreateView(ListCreateAPIView):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [SearchFilter]
    search_fields = ['name', 'contact']

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        res = super().create(request, *args, **kwargs)
        return Response(success(res.data), status=status.HTTP_201_CREATED)


class SupplierDetailView(RetrieveUpdateDestroyAPIView):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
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


class ItemListCreateView(ListCreateAPIView):
    queryset = Item.objects.select_related('category', 'default_supplier').all().order_by('-id')
    serializer_class = ItemSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['category', 'default_supplier']
    search_fields = ['code', 'name', 'spec']
    ordering_fields = ['code', 'name', 'created_at', 'min_stock']

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        ser = ItemSerializer(data=request.data)
        if not ser.is_valid():
            return Response(error(ser.errors), status=status.HTTP_400_BAD_REQUEST)
        ser.save()
        return Response(success(ser.data), status=status.HTTP_201_CREATED)


class ItemDetailView(RetrieveUpdateDestroyAPIView):
    queryset = Item.objects.select_related('category', 'default_supplier')
    serializer_class = ItemSerializer
    permission_classes = [ReadOnlyUnlessStaff]

    def retrieve(self, request, *args, **kwargs):
        res = super().retrieve(request, *args, **kwargs)
        return Response(success(res.data))

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        res = super().update(request, *args, **kwargs)
        from apps.inventory.log_utils import log_operation
        log_operation(request.user, 'update', 'Item', instance.id, f'修改物品 {instance.code} {instance.name}')
        return Response(success(res.data))

    def perform_destroy(self, instance):
        from apps.inventory.log_utils import log_operation
        log_operation(self.request.user, 'delete', 'Item', instance.id, f'删除物品 {instance.code} {instance.name}')
        instance.delete()

    def destroy(self, request, *args, **kwargs):
        super().destroy(request, *args, **kwargs)
        return Response(success())


class ItemSearchView(APIView):
    """远程搜索物品（用于入库/出库表单）"""
    permission_classes = [ReadOnlyUnlessStaff]

    def get(self, request):
        q = request.query_params.get('q', '').strip()
        if not q:
            return Response(success([]))
        from django.db.models import Q
        qs = Item.objects.filter(Q(code__icontains=q) | Q(name__icontains=q))
        qs = qs.select_related('category', 'default_supplier')[:50]
        data = ItemSerializer(qs, many=True).data
        return Response(success(data))
