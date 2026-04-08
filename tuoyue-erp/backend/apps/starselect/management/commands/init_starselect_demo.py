import random

from django.core.management.base import BaseCommand

from apps.starselect.models import Influencer, InfluencerMetrics30D, Tag


class Command(BaseCommand):
    help = "初始化达人检索演示数据"

    def handle(self, *args, **options):
        tags = [
            ("beauty", "美妆"),
            ("fashion", "穿搭"),
            ("home", "家居"),
            ("food", "美食"),
            ("digital", "数码"),
        ]
        for key, name in tags:
            Tag.objects.get_or_create(tag_key=key, defaults={"display_name": name, "language_code": "zh"})

        tag_objs = list(Tag.objects.all())
        created = 0
        for i in range(1, 31):
            username = f"creator_{i:02d}"
            influencer, was_created = Influencer.objects.get_or_create(
                username=username,
                defaults={
                    "display_name": f"达人 {i:02d}",
                    "avatar_url": "",
                    "bio_text": "演示达人资料",
                    "country_codes": ["CN"],
                    "language_codes": ["zh"],
                    "categories": ["demo"],
                    "quote_min_usd": random.randint(50, 200),
                    "quote_max_usd": random.randint(200, 800),
                    "follower_quality_score": round(random.uniform(0.4, 0.95), 2),
                },
            )
            if was_created:
                created += 1
            influencer.tags.set(random.sample(tag_objs, k=random.randint(1, min(3, len(tag_objs)))))
            followers = random.randint(1000, 200000)
            InfluencerMetrics30D.objects.create(
                influencer=influencer,
                platform="TikTok",
                follower_count_latest=followers,
                follower_growth_rate_30d=round(random.uniform(-0.1, 0.6), 3),
                engagement_rate_avg_30d=round(random.uniform(0.01, 0.18), 3),
                active_score_30d=round(random.uniform(0.1, 0.95), 3),
                follower_conversion_rate_30d=round(random.uniform(0.0, 0.2), 3),
                employment_value_score_30d=round(random.uniform(0.1, 0.95), 3),
            )

        self.stdout.write(self.style.SUCCESS(f"StarSelect demo initialized. influencers_created={created}"))

