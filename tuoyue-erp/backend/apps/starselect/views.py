import csv
import os
from datetime import date, timedelta

from django.db import models
from django.db.models import OuterRef, Subquery
from django.http import HttpResponse
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.response import error, success

from .models import Influencer, InfluencerMetrics30D, Project, ProjectInfluencer, Tag
from .pagination import StarSelectPagination
from .serializers import (
    InfluencerMetrics30DSerializer,
    InfluencerSerializer,
    ProjectInfluencerSerializer,
    ProjectSerializer,
    TagSerializer,
)


def parse_csv_param(value: str):
    if not value:
        return []
    return [x.strip() for x in value.split(",") if x.strip()]


def parse_float(value):
    if value is None or value == "":
        return None
    try:
        return float(value)
    except Exception:
        return None


def parse_int(value):
    if value is None or value == "":
        return None
    try:
        return int(value)
    except Exception:
        return None



class TagViewSet(viewsets.ModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "id"

    def list(self, request, *args, **kwargs):
        data = self.get_serializer(self.get_queryset(), many=True).data
        return Response(success({"items": data}))

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(success(serializer.data), status=status.HTTP_201_CREATED)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(success())


class InfluencerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Influencer.objects.all()
    serializer_class = InfluencerSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StarSelectPagination
    lookup_field = "id"

    def get_queryset(self):
        return self._annotate_latest_metrics(Influencer.objects.all(), "TikTok")

    def _annotate_latest_metrics(self, queryset, platform: str):
        latest = InfluencerMetrics30D.objects.filter(influencer_id=OuterRef("pk"), platform=platform).order_by("-computed_at")
        return queryset.annotate(
            _m_platform=Subquery(latest.values("platform")[:1]),
            _m_window_start_date=Subquery(latest.values("window_start_date")[:1]),
            _m_window_end_date=Subquery(latest.values("window_end_date")[:1]),
            _m_follower_count_latest=Subquery(latest.values("follower_count_latest")[:1]),
            _m_follower_growth_rate_30d=Subquery(latest.values("follower_growth_rate_30d")[:1]),
            _m_engagement_rate_avg_30d=Subquery(latest.values("engagement_rate_avg_30d")[:1]),
            _m_active_score_30d=Subquery(latest.values("active_score_30d")[:1]),
            _m_follower_conversion_rate_30d=Subquery(latest.values("follower_conversion_rate_30d")[:1]),
            _m_employment_value_score_30d=Subquery(latest.values("employment_value_score_30d")[:1]),
            _m_computed_at=Subquery(latest.values("computed_at")[:1]),
        )

    @action(detail=False, methods=["get"], url_path="search")
    def search(self, request):
        keyword = str(request.query_params.get("keyword") or "").strip()
        platforms = parse_csv_param(str(request.query_params.get("platforms") or "TikTok"))
        platform = platforms[0] if platforms else "TikTok"

        countries = parse_csv_param(str(request.query_params.get("countries") or ""))
        languages = parse_csv_param(str(request.query_params.get("languages") or ""))
        categories = parse_csv_param(str(request.query_params.get("categories") or ""))

        min_followers = parse_int(request.query_params.get("minFollowers"))
        max_followers = parse_int(request.query_params.get("maxFollowers"))
        min_engagement = parse_float(request.query_params.get("minEngagementRate"))
        max_engagement = parse_float(request.query_params.get("maxEngagementRate"))
        min_growth = parse_float(request.query_params.get("minGrowthRate"))
        max_growth = parse_float(request.query_params.get("maxGrowthRate"))
        min_quote = parse_int(request.query_params.get("minQuote"))
        max_quote = parse_int(request.query_params.get("maxQuote"))

        tag_ids = parse_csv_param(str(request.query_params.get("tagIds") or request.query_params.get("tags") or ""))

        sort_by = str(request.query_params.get("sortBy") or "employment_value_score_30d").strip() or "employment_value_score_30d"
        sort_order = str(request.query_params.get("sortOrder") or "desc").strip().lower()

        qs = Influencer.objects.all()
        if keyword:
            qs = qs.filter(models.Q(display_name__icontains=keyword) | models.Q(username__icontains=keyword))
        if tag_ids:
            qs = qs.filter(tags__id__in=tag_ids).distinct()
        if countries:
            q = models.Q()
            for code in countries:
                q |= models.Q(country_codes__contains=[code])
            qs = qs.filter(q)
        if languages:
            q = models.Q()
            for code in languages:
                q |= models.Q(language_codes__contains=[code])
            qs = qs.filter(q)
        if categories:
            q = models.Q()
            for c in categories:
                q |= models.Q(categories__contains=[c])
            qs = qs.filter(q)
        if min_quote is not None:
            qs = qs.filter(models.Q(quote_min_usd__gte=min_quote) | models.Q(quote_max_usd__gte=min_quote))
        if max_quote is not None:
            qs = qs.filter(models.Q(quote_min_usd__lte=max_quote) | models.Q(quote_max_usd__lte=max_quote))

        metrics = InfluencerMetrics30D.objects.filter(influencer_id=OuterRef("pk"), platform=platform).order_by("-computed_at")

        if (
            min_followers is not None
            or max_followers is not None
            or min_engagement is not None
            or max_engagement is not None
            or min_growth is not None
            or max_growth is not None
        ):
            follower_count_latest = Subquery(metrics.values("follower_count_latest")[:1])
            engagement_rate_avg_30d = Subquery(metrics.values("engagement_rate_avg_30d")[:1])
            follower_growth_rate_30d = Subquery(metrics.values("follower_growth_rate_30d")[:1])
            qs = qs.annotate(
                _followers=follower_count_latest,
                _engagement=engagement_rate_avg_30d,
                _growth=follower_growth_rate_30d,
            )
            if min_followers is not None:
                qs = qs.filter(_followers__gte=min_followers)
            if max_followers is not None:
                qs = qs.filter(_followers__lte=max_followers)
            if min_engagement is not None:
                qs = qs.filter(_engagement__gte=min_engagement)
            if max_engagement is not None:
                qs = qs.filter(_engagement__lte=max_engagement)
            if min_growth is not None:
                qs = qs.filter(_growth__gte=min_growth)
            if max_growth is not None:
                qs = qs.filter(_growth__lte=max_growth)

        qs = self._annotate_latest_metrics(qs, platform)

        sort_map = {
            "employment_value_score_30d": "_m_employment_value_score_30d",
            "follower_count_latest": "_m_follower_count_latest",
            "follower_growth_rate_30d": "_m_follower_growth_rate_30d",
            "engagement_rate_avg_30d": "_m_engagement_rate_avg_30d",
            "active_score_30d": "_m_active_score_30d",
            "follower_conversion_rate_30d": "_m_follower_conversion_rate_30d",
            "follower_quality_score": "follower_quality_score",
            "quote_min_usd": "quote_min_usd",
            "quote_max_usd": "quote_max_usd",
            "updated_at": "updated_at",
        }
        sort_field = sort_map.get(sort_by, sort_map["employment_value_score_30d"])
        prefix = "" if sort_order == "asc" else "-"
        qs = qs.order_by(f"{prefix}{sort_field}", "-updated_at")

        page = self.paginate_queryset(qs)
        data = self.get_serializer(page, many=True).data
        paginator = getattr(self, "paginator", None)
        count = paginator.page.paginator.count if paginator and getattr(paginator, "page", None) else qs.count()
        page_number = paginator.page.number if paginator and getattr(paginator, "page", None) else 1
        page_size = paginator.get_page_size(request) if paginator else len(data)
        return Response(success({"items": data, "count": count, "page": page_number, "page_size": page_size}))

    @action(detail=False, methods=["get"], url_path="shop/search")
    def shop_search(self, request):
        keyword = str(request.query_params.get("keyword") or "").strip()
        platforms = parse_csv_param(str(request.query_params.get("platforms") or "TikTok"))
        platform = platforms[0] if platforms else "TikTok"

        min_followers = parse_int(request.query_params.get("minFollowers"))
        max_followers = parse_int(request.query_params.get("maxFollowers"))

        qs = Influencer.objects.all()
        if keyword:
            qs = qs.filter(models.Q(display_name__icontains=keyword) | models.Q(username__icontains=keyword))

        metrics = InfluencerMetrics30D.objects.filter(influencer_id=OuterRef("pk"), platform=platform).order_by("-computed_at")
        if min_followers is not None or max_followers is not None:
            follower_count_latest = Subquery(metrics.values("follower_count_latest")[:1])
            qs = qs.annotate(_followers=follower_count_latest)
            if min_followers is not None:
                qs = qs.filter(_followers__gte=min_followers)
            if max_followers is not None:
                qs = qs.filter(_followers__lte=max_followers)

        qs = self._annotate_latest_metrics(qs, platform).order_by("-_m_employment_value_score_30d", "-updated_at")

        page = self.paginate_queryset(qs)
        data = self.get_serializer(page, many=True).data
        paginator = getattr(self, "paginator", None)
        count = paginator.page.paginator.count if paginator and getattr(paginator, "page", None) else qs.count()
        page_number = paginator.page.number if paginator and getattr(paginator, "page", None) else 1
        page_size = paginator.get_page_size(request) if paginator else len(data)
        return Response(success({"items": data, "count": count, "page": page_number, "page_size": page_size}))

    @action(detail=True, methods=["get"], url_path="metrics")
    def metrics(self, request, id=None):
        platform = str(request.query_params.get("platform") or "TikTok")
        days = request.query_params.get("days")
        qs = InfluencerMetrics30D.objects.filter(influencer_id=id, platform=platform).order_by("-computed_at")
        if days:
            try:
                cutoff = date.today() - timedelta(days=int(days))
                qs = qs.filter(window_end_date__gte=cutoff)
            except Exception:
                pass
        data = InfluencerMetrics30DSerializer(qs[:200], many=True).data
        return Response(success({"items": data}))

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        data = self.get_serializer(instance).data
        return Response(success(data))


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StarSelectPagination
    lookup_field = "id"

    def get_queryset(self):
        return Project.objects.filter(owner=self.request.user)

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        page = self.paginate_queryset(qs)
        data = self.get_serializer(page, many=True).data
        paginator = getattr(self, "paginator", None)
        count = paginator.page.paginator.count if paginator and getattr(paginator, "page", None) else qs.count()
        page_number = paginator.page.number if paginator and getattr(paginator, "page", None) else 1
        page_size = paginator.get_page_size(request) if paginator else len(data)
        return Response(success({"items": data, "count": count, "page": page_number, "page_size": page_size}))

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        data = self.get_serializer(instance).data
        return Response(success(data))

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(owner=request.user)
        return Response(success(serializer.data), status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(success(serializer.data))

    def partial_update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return Response(success())

    @action(detail=True, methods=["get"], url_path="influencers")
    def influencers(self, request, id=None):
        project = self.get_object()
        items = ProjectInfluencer.objects.filter(project=project).select_related("influencer")
        data = ProjectInfluencerSerializer(items, many=True).data
        return Response(success({"items": data}))

    @action(detail=True, methods=["post"], url_path="add_influencer")
    def add_influencer(self, request, id=None):
        project = self.get_object()
        influencer_id = request.data.get("influencer_id")
        note = str(request.data.get("note") or "").strip()
        if not influencer_id:
            return Response(error("缺少 influencer_id"), status=400)
        try:
            influencer = Influencer.objects.get(id=influencer_id)
        except Influencer.DoesNotExist:
            return Response(error("达人不存在"), status=404)
        item, _created = ProjectInfluencer.objects.get_or_create(project=project, influencer=influencer, defaults={"note": note})
        if note and item.note != note:
            item.note = note
            item.save(update_fields=["note"])
        return Response(success({"id": str(item.id)}))

    @action(detail=True, methods=["post"], url_path="remove_influencer")
    def remove_influencer(self, request, id=None):
        project = self.get_object()
        influencer_id = request.data.get("influencer_id")
        if not influencer_id:
            return Response(error("缺少 influencer_id"), status=400)
        ProjectInfluencer.objects.filter(project=project, influencer_id=influencer_id).delete()
        return Response(success())

    @action(detail=True, methods=["get"], url_path="export_csv")
    def export_csv(self, request, id=None):
        project = self.get_object()
        items = ProjectInfluencer.objects.filter(project=project).select_related("influencer")
        response = HttpResponse(content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = f'attachment; filename="{project.name}.csv"'
        writer = csv.writer(response)
        writer.writerow(["display_name", "username", "country_codes", "quote_min_usd", "quote_max_usd", "note"])
        for item in items:
            inf = item.influencer
            writer.writerow(
                [
                    inf.display_name,
                    inf.username,
                    ",".join(inf.country_codes or []),
                    inf.quote_min_usd or "",
                    inf.quote_max_usd or "",
                    item.note,
                ]
            )
        return response


class DataViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=["get"], url_path="tiktok/search")
    def tiktok_search(self, request):
        client_id = os.getenv("TIKTOK_CLIENT_ID", "")
        client_secret = os.getenv("TIKTOK_CLIENT_SECRET", "")
        if not client_id or not client_secret:
            return Response(error("未配置 TIKTOK_CLIENT_ID/TIKTOK_CLIENT_SECRET", 503), status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(success({"items": []}))
