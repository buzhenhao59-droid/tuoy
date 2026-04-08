from rest_framework import serializers

from .models import Influencer, InfluencerMetrics30D, Project, ProjectInfluencer, Tag


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "tag_key", "display_name", "language_code", "created_at"]


class InfluencerMetrics30DSerializer(serializers.ModelSerializer):
    class Meta:
        model = InfluencerMetrics30D
        fields = [
            "id",
            "platform",
            "window_start_date",
            "window_end_date",
            "follower_count_latest",
            "follower_growth_rate_30d",
            "engagement_rate_avg_30d",
            "active_score_30d",
            "follower_conversion_rate_30d",
            "employment_value_score_30d",
            "computed_at",
        ]


class InfluencerSerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True, read_only=True)
    metrics_30d_latest = serializers.SerializerMethodField()

    class Meta:
        model = Influencer
        fields = [
            "id",
            "external_account_id",
            "username",
            "display_name",
            "avatar_url",
            "bio_text",
            "country_codes",
            "language_codes",
            "categories",
            "quote_min_usd",
            "quote_max_usd",
            "follower_quality_score",
            "tags",
            "metrics_30d_latest",
            "created_at",
            "updated_at",
        ]

    def get_metrics_30d_latest(self, obj: Influencer):
        platform = getattr(obj, "_m_platform", None)
        if not platform:
            return {}
        return {
            "platform": platform,
            "window_start_date": getattr(obj, "_m_window_start_date", None),
            "window_end_date": getattr(obj, "_m_window_end_date", None),
            "follower_count_latest": getattr(obj, "_m_follower_count_latest", None),
            "follower_growth_rate_30d": getattr(obj, "_m_follower_growth_rate_30d", None),
            "engagement_rate_avg_30d": getattr(obj, "_m_engagement_rate_avg_30d", None),
            "active_score_30d": getattr(obj, "_m_active_score_30d", None),
            "follower_conversion_rate_30d": getattr(obj, "_m_follower_conversion_rate_30d", None),
            "employment_value_score_30d": getattr(obj, "_m_employment_value_score_30d", None),
            "computed_at": getattr(obj, "_m_computed_at", None),
        }


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "name", "description", "status", "created_at", "updated_at"]


class ProjectInfluencerSerializer(serializers.ModelSerializer):
    influencer = InfluencerSerializer(read_only=True)

    class Meta:
        model = ProjectInfluencer
        fields = ["id", "project", "influencer", "note", "created_at"]
