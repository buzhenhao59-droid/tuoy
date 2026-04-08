import csv
from datetime import timedelta
from io import StringIO

from django.db.models import Count, Q
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .filters import StoreFilter
from .models import (
    AppNotification,
    AuthorizationToken,
    BrazilInvoice,
    OtherAuthorization,
    Platform,
    SourcingAccount,
    Store,
    StoreGroup,
)
from .serializers import (
    AppNotificationSerializer,
    AuthorizationTokenSerializer,
    BrazilInvoiceSerializer,
    OtherAuthorizationSerializer,
    PlatformSerializer,
    SourcingAccountSerializer,
    StoreGroupSerializer,
    StoreSerializer,
)


class PlatformViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Platform.objects.filter(is_active=True)
    serializer_class = PlatformSerializer
    pagination_class = None

    def get_queryset(self):
        qs = super().get_queryset()
        authorized = Count(
            "stores",
            filter=Q(stores__authorization_status=Store.STATUS_AUTHORIZED),
        )
        total = Count("stores")
        return qs.annotate(authorized_count=authorized, total_count=total)

    @action(detail=True, methods=["post"])
    def simulate_oauth(self, request, pk=None):
        """模拟平台 OAuth：创建待授权店铺并返回说明（非空壳：写入数据库）。"""
        platform = self.get_object()
        name = (request.data.get("name") or f"{platform.name}新店铺").strip()
        site = (request.data.get("site") or "").strip()
        store_type = request.data.get("store_type") or Store.STORE_TYPE_REGULAR
        alias = (request.data.get("alias") or "").strip()
        store = Store.objects.create(
            platform=platform,
            name=name,
            site=site,
            store_type=store_type,
            alias=alias,
            authorization_status=Store.STATUS_PENDING,
            needs_reauthorization=False,
        )
        return Response(
            {
                "ok": True,
                "message": "已创建待授权记录。生产环境此处应跳转平台 OAuth 并在回调中写入令牌。",
                "store": StoreSerializer(store).data,
            },
            status=status.HTTP_201_CREATED,
        )


class StoreGroupViewSet(viewsets.ModelViewSet):
    queryset = StoreGroup.objects.all()
    serializer_class = StoreGroupSerializer
    pagination_class = None

    def get_queryset(self):
        return StoreGroup.objects.annotate(store_count=Count("stores"))


class StoreViewSet(viewsets.ModelViewSet):
    queryset = Store.objects.select_related("platform", "group", "global_store").all()
    serializer_class = StoreSerializer
    filterset_class = StoreFilter
    ordering_fields = ["sort_order", "id", "authorization_time", "name"]

    @action(detail=False, methods=["post"])
    def batch_set_group(self, request):
        ids = request.data.get("ids") or []
        group_id = request.data.get("group_id")
        if not isinstance(ids, list) or not ids:
            return Response({"detail": "ids 不能为空"}, status=400)
        group = None
        if group_id is not None and group_id != "":
            try:
                group = StoreGroup.objects.get(pk=group_id)
            except StoreGroup.DoesNotExist:
                return Response({"detail": "分组不存在"}, status=400)
        updated = Store.objects.filter(pk__in=ids).update(group=group)
        return Response({"updated": updated})

    @action(detail=False, methods=["post"])
    def update_sort(self, request):
        """body: { "ordered_ids": [3,1,2] } 从前到后 sort_order 递增"""
        ordered = request.data.get("ordered_ids")
        if not isinstance(ordered, list):
            return Response({"detail": "ordered_ids 须为数组"}, status=400)
        for index, sid in enumerate(ordered):
            Store.objects.filter(pk=sid).update(sort_order=index)
        return Response({"ok": True})

    @action(detail=False, methods=["post"])
    def complete_authorization(self, request):
        """模拟授权完成：将店铺标为已授权并写入占位令牌。"""
        store_id = request.data.get("store_id")
        days = int(request.data.get("expires_days") or 30)
        if not store_id:
            return Response({"detail": "store_id 必填"}, status=400)
        try:
            store = Store.objects.get(pk=store_id)
        except Store.DoesNotExist:
            return Response({"detail": "店铺不存在"}, status=404)
        now = timezone.now()
        store.authorization_status = Store.STATUS_AUTHORIZED
        store.authorization_time = now
        store.needs_reauthorization = False
        store.save(
            update_fields=[
                "authorization_status",
                "authorization_time",
                "needs_reauthorization",
                "updated_at",
            ]
        )
        expires = now + timedelta(days=days)
        token, _ = AuthorizationToken.objects.update_or_create(
            store=store,
            defaults={
                "access_token": request.data.get("access_token") or "demo-access-token",
                "refresh_token": request.data.get("refresh_token") or "demo-refresh-token",
                "expires_at": expires,
            },
        )
        return Response(
            {
                "store": StoreSerializer(store).data,
                "token": AuthorizationTokenSerializer(token).data,
            }
        )

    @action(detail=False, methods=["post"])
    def mark_reauthorize(self, request):
        ids = request.data.get("ids") or []
        flag = bool(request.data.get("needs_reauthorization", True))
        if not ids:
            return Response({"detail": "ids 不能为空"}, status=400)
        Store.objects.filter(pk__in=ids).update(needs_reauthorization=flag)
        return Response({"ok": True})

    @action(detail=False, methods=["get"])
    def export_csv(self, request):
        qs = self.filter_queryset(self.get_queryset())
        buf = StringIO()
        writer = csv.writer(buf)
        writer.writerow(
            [
                "序号",
                "店铺名称",
                "所属全球店",
                "站点",
                "类目等级",
                "分组",
                "别名",
                "授权时间",
                "授权状态",
            ]
        )
        for i, s in enumerate(qs, start=1):
            writer.writerow(
                [
                    i,
                    s.name,
                    s.global_store.name if s.global_store_id else "",
                    s.site,
                    s.category_level,
                    s.group.name if s.group_id else "",
                    s.alias,
                    s.authorization_time.isoformat() if s.authorization_time else "",
                    s.get_authorization_status_display(),
                ]
            )
        resp = HttpResponse(buf.getvalue(), content_type="text/csv; charset=utf-8-sig")
        resp["Content-Disposition"] = 'attachment; filename="stores_export.csv"'
        return resp

    @action(detail=False, methods=["post"], url_path="batch_delete")
    def batch_delete(self, request):
        ids = request.data.get("ids") or []
        if not ids:
            return Response({"detail": "ids 不能为空"}, status=400)
        deleted, _ = Store.objects.filter(pk__in=ids).delete()
        return Response({"deleted": deleted})


class SourcingAccountViewSet(viewsets.ModelViewSet):
    queryset = SourcingAccount.objects.all()
    serializer_class = SourcingAccountSerializer
    filterset_fields = ["platform_code", "status"]
    search_fields = ["name", "login_account"]


class OtherAuthorizationViewSet(viewsets.ModelViewSet):
    queryset = OtherAuthorization.objects.all()
    serializer_class = OtherAuthorizationSerializer
    filterset_fields = ["auth_type", "status"]
    search_fields = ["title", "credential_hint"]


class BrazilInvoiceViewSet(viewsets.ModelViewSet):
    queryset = BrazilInvoice.objects.select_related("store").all()
    serializer_class = BrazilInvoiceSerializer
    filterset_fields = ["store", "status", "currency"]


class AppNotificationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AppNotification.objects.filter(is_active=True)
    serializer_class = AppNotificationSerializer


class DashboardViewSet(viewsets.ViewSet):
    """聚合：平台统计、提醒"""

    def list(self, request):
        platforms = Platform.objects.filter(is_active=True).count()
        stores = Store.objects.count()
        authorized = Store.objects.filter(
            authorization_status=Store.STATUS_AUTHORIZED
        ).count()
        not_authorized = stores - authorized
        reauth = Store.objects.filter(needs_reauthorization=True).count()
        notes = list(
            AppNotification.objects.filter(is_active=True).values("id", "message")[:5]
        )
        return Response(
            {
                "platform_total": platforms,
                "store_total": stores,
                "authorized_count": authorized,
                "not_authorized_count": not_authorized,
                "needs_reauthorization_count": reauth,
                "notifications": notes,
            }
        )
