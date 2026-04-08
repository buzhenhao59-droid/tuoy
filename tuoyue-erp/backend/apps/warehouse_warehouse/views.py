from rest_framework import status
from rest_framework.response import Response
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from django_filters.rest_framework import DjangoFilterBackend
from config.response import success, error
from .models import Warehouse, WarehouseLocation
from .serializers import WarehouseSerializer, WarehouseLocationSerializer
from apps.warehouse_users.permissions import ReadOnlyUnlessStaff


class WarehouseListCreateView(ListCreateAPIView):
    queryset = Warehouse.objects.all()
    serializer_class = WarehouseSerializer
    permission_classes = [ReadOnlyUnlessStaff]

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        res = super().create(request, *args, **kwargs)
        return Response(success(res.data), status=status.HTTP_201_CREATED)


class WarehouseDetailView(RetrieveUpdateDestroyAPIView):
    queryset = Warehouse.objects.all()
    serializer_class = WarehouseSerializer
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


class LocationListCreateView(ListCreateAPIView):
    queryset = WarehouseLocation.objects.select_related('warehouse').all()
    serializer_class = WarehouseLocationSerializer
    permission_classes = [ReadOnlyUnlessStaff]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['warehouse']

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        res = super().create(request, *args, **kwargs)
        return Response(success(res.data), status=status.HTTP_201_CREATED)


class LocationDetailView(RetrieveUpdateDestroyAPIView):
    queryset = WarehouseLocation.objects.select_related('warehouse')
    serializer_class = WarehouseLocationSerializer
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
