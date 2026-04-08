import uuid

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Tag",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("tag_key", models.CharField(max_length=64, unique=True)),
                ("display_name", models.CharField(default="", max_length=64)),
                ("language_code", models.CharField(default="zh", max_length=8)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={"db_table": "starselect_tags", "ordering": ["display_name", "tag_key"]},
        ),
        migrations.CreateModel(
            name="Influencer",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("external_account_id", models.CharField(blank=True, db_index=True, default="", max_length=64)),
                ("username", models.CharField(blank=True, db_index=True, default="", max_length=64)),
                ("display_name", models.CharField(blank=True, default="", max_length=128)),
                ("avatar_url", models.URLField(blank=True, default="", max_length=500)),
                ("bio_text", models.TextField(blank=True, default="")),
                ("country_codes", models.JSONField(blank=True, default=list)),
                ("language_codes", models.JSONField(blank=True, default=list)),
                ("categories", models.JSONField(blank=True, default=list)),
                ("quote_min_usd", models.IntegerField(blank=True, null=True)),
                ("quote_max_usd", models.IntegerField(blank=True, null=True)),
                ("follower_quality_score", models.FloatField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"db_table": "starselect_influencers", "ordering": ["-updated_at"]},
        ),
        migrations.CreateModel(
            name="Project",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("name", models.CharField(max_length=128)),
                ("description", models.TextField(blank=True, default="")),
                (
                    "status",
                    models.CharField(
                        choices=[("active", "进行中"), ("archived", "已归档")],
                        db_index=True,
                        default="active",
                        max_length=16,
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "owner",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="starselect_projects", to=settings.AUTH_USER_MODEL),
                ),
            ],
            options={"db_table": "starselect_projects", "ordering": ["-updated_at"], "unique_together": {("owner", "name")}},
        ),
        migrations.CreateModel(
            name="InfluencerMetrics30D",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                (
                    "platform",
                    models.CharField(choices=[("TikTok", "TikTok")], db_index=True, default="TikTok", max_length=16),
                ),
                ("window_start_date", models.DateField(blank=True, null=True)),
                ("window_end_date", models.DateField(blank=True, db_index=True, null=True)),
                ("follower_count_latest", models.BigIntegerField(blank=True, null=True)),
                ("follower_growth_rate_30d", models.FloatField(blank=True, null=True)),
                ("engagement_rate_avg_30d", models.FloatField(blank=True, null=True)),
                ("active_score_30d", models.FloatField(blank=True, null=True)),
                ("follower_conversion_rate_30d", models.FloatField(blank=True, null=True)),
                ("employment_value_score_30d", models.FloatField(blank=True, null=True)),
                ("computed_at", models.DateTimeField(auto_now_add=True, db_index=True)),
                (
                    "influencer",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="metrics_30d", to="starselect.influencer"),
                ),
            ],
            options={
                "db_table": "starselect_metrics_30d",
                "ordering": ["-computed_at"],
                "indexes": [
                    models.Index(fields=["platform", "window_end_date"], name="starselect_p_1a6c36_idx"),
                    models.Index(fields=["influencer", "platform", "computed_at"], name="starselect_i_88aa84_idx"),
                ],
            },
        ),
        migrations.CreateModel(
            name="InfluencerTag",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "influencer",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to="starselect.influencer"),
                ),
                (
                    "tag",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to="starselect.tag"),
                ),
            ],
            options={"db_table": "starselect_influencer_tags", "unique_together": {("influencer", "tag")}},
        ),
        migrations.CreateModel(
            name="ProjectInfluencer",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("note", models.CharField(blank=True, default="", max_length=255)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "influencer",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="project_items", to="starselect.influencer"),
                ),
                (
                    "project",
                    models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="starselect.project"),
                ),
            ],
            options={"db_table": "starselect_project_influencers", "unique_together": {("project", "influencer")}},
        ),
        migrations.AddField(
            model_name="influencer",
            name="tags",
            field=models.ManyToManyField(related_name="influencers", through="starselect.InfluencerTag", to="starselect.tag"),
        ),
    ]
