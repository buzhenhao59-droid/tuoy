import uuid

from django.conf import settings
from django.db import models


class Tag(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tag_key = models.CharField(max_length=64, unique=True)
    display_name = models.CharField(max_length=64, default="")
    language_code = models.CharField(max_length=8, default="zh")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "starselect_tags"
        ordering = ["display_name", "tag_key"]


class Influencer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    external_account_id = models.CharField(max_length=64, default="", blank=True, db_index=True)
    username = models.CharField(max_length=64, default="", blank=True, db_index=True)
    display_name = models.CharField(max_length=128, default="", blank=True)
    avatar_url = models.URLField(max_length=500, default="", blank=True)
    bio_text = models.TextField(default="", blank=True)
    country_codes = models.JSONField(default=list, blank=True)
    language_codes = models.JSONField(default=list, blank=True)
    categories = models.JSONField(default=list, blank=True)
    quote_min_usd = models.IntegerField(null=True, blank=True)
    quote_max_usd = models.IntegerField(null=True, blank=True)
    follower_quality_score = models.FloatField(null=True, blank=True)
    tags = models.ManyToManyField(Tag, through="InfluencerTag", related_name="influencers")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "starselect_influencers"
        ordering = ["-updated_at"]


class InfluencerTag(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    influencer = models.ForeignKey(Influencer, on_delete=models.CASCADE)
    tag = models.ForeignKey(Tag, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "starselect_influencer_tags"
        unique_together = ("influencer", "tag")


class InfluencerMetrics30D(models.Model):
    PLATFORM_TIKTOK = "TikTok"
    PLATFORM_CHOICES = (
        (PLATFORM_TIKTOK, "TikTok"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    influencer = models.ForeignKey(Influencer, on_delete=models.CASCADE, related_name="metrics_30d")
    platform = models.CharField(max_length=16, choices=PLATFORM_CHOICES, default=PLATFORM_TIKTOK, db_index=True)
    window_start_date = models.DateField(null=True, blank=True)
    window_end_date = models.DateField(null=True, blank=True, db_index=True)
    follower_count_latest = models.BigIntegerField(null=True, blank=True)
    follower_growth_rate_30d = models.FloatField(null=True, blank=True)
    engagement_rate_avg_30d = models.FloatField(null=True, blank=True)
    active_score_30d = models.FloatField(null=True, blank=True)
    follower_conversion_rate_30d = models.FloatField(null=True, blank=True)
    employment_value_score_30d = models.FloatField(null=True, blank=True)
    computed_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "starselect_metrics_30d"
        ordering = ["-computed_at"]
        indexes = [
            models.Index(fields=["platform", "window_end_date"]),
            models.Index(fields=["influencer", "platform", "computed_at"]),
        ]


class Project(models.Model):
    STATUS_ACTIVE = "active"
    STATUS_ARCHIVED = "archived"
    STATUS_CHOICES = (
        (STATUS_ACTIVE, "进行中"),
        (STATUS_ARCHIVED, "已归档"),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="starselect_projects")
    name = models.CharField(max_length=128)
    description = models.TextField(default="", blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default=STATUS_ACTIVE, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "starselect_projects"
        ordering = ["-updated_at"]
        unique_together = ("owner", "name")


class ProjectInfluencer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="items")
    influencer = models.ForeignKey(Influencer, on_delete=models.CASCADE, related_name="project_items")
    note = models.CharField(max_length=255, default="", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "starselect_project_influencers"
        unique_together = ("project", "influencer")
