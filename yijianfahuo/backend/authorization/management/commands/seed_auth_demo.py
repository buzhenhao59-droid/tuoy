from django.core.management.base import BaseCommand
from django.utils import timezone

from authorization.models import (
    AppNotification,
    AuthorizationToken,
    BrazilInvoice,
    OtherAuthorization,
    Platform,
    SourcingAccount,
    Store,
    StoreGroup,
)


class Command(BaseCommand):
    help = "写入演示数据：平台、分组、店铺、货源账号、其他授权、海外发票、提醒"

    def handle(self, *args, **options):
        BrazilInvoice.objects.all().delete()
        AuthorizationToken.objects.all().delete()
        Store.objects.all().delete()
        StoreGroup.objects.all().delete()
        Platform.objects.all().delete()
        SourcingAccount.objects.all().delete()
        OtherAuthorization.objects.all().delete()
        AppNotification.objects.all().delete()

        platforms_data = [
            ("tiktok", "TikTok Shop", 10),
            ("shopee", "Shopee", 20),
            ("lazada", "Lazada", 30),
            ("temu", "Temu", 40),
            ("shein", "SHEIN", 50),
            ("ozon", "Ozon", 60),
            ("aliexpress", "AliExpress", 70),
            ("amazon", "Amazon", 80),
            ("shopify", "Shopify", 90),
            ("ebay", "eBay", 100),
            ("wish", "Wish", 110),
            ("mercadolibre", "Mercado Libre", 120),
            ("coupang", "Coupang", 130),
            ("rakuten", "Rakuten", 140),
            ("woocommerce", "WooCommerce", 150),
        ]
        platforms = []
        for code, name, order in platforms_data:
            platforms.append(
                Platform.objects.create(code=code, name=name, sort_order=order)
            )

        g_a = StoreGroup.objects.create(name="主力店群", sort_order=0)
        g_b = StoreGroup.objects.create(name="测款店", sort_order=1)

        p_amazon = Platform.objects.get(code="amazon")
        p_shopee = Platform.objects.get(code="shopee")

        global_amazon = Store.objects.create(
            platform=p_amazon,
            name="亚马逊全球店-A",
            store_type=Store.STORE_TYPE_GLOBAL,
            site="Global",
            group=g_a,
            alias="全球主号",
            authorization_status=Store.STATUS_AUTHORIZED,
            authorization_time=timezone.now(),
            category_level="L3",
        )

        Store.objects.create(
            platform=p_amazon,
            name="亚马逊美国站-店铺1",
            store_type=Store.STORE_TYPE_REGULAR,
            global_store=global_amazon,
            site="US",
            group=g_a,
            alias="美站1",
            external_id="A1B2C3",
            authorization_status=Store.STATUS_AUTHORIZED,
            authorization_time=timezone.now(),
            category_level="L3",
        )
        Store.objects.create(
            platform=p_shopee,
            name="Shopee-MY-01",
            store_type=Store.STORE_TYPE_REGULAR,
            site="MY",
            group=g_b,
            alias="马来测款",
            external_id="SP-MY-88",
            authorization_status=Store.STATUS_EXPIRED,
            authorization_time=timezone.now() - timezone.timedelta(days=120),
            needs_reauthorization=True,
            category_level="L2",
        )
        Store.objects.create(
            platform=Platform.objects.get(code="tiktok"),
            name="TikTok-US-待授权",
            store_type=Store.STORE_TYPE_REGULAR,
            site="US",
            authorization_status=Store.STATUS_PENDING,
            category_level="—",
        )

        SourcingAccount.objects.create(
            name="1688采购主账号",
            platform_code="1688",
            login_account="demo_buyer",
            status=SourcingAccount.STATUS_OK,
            authorized_at=timezone.now(),
            remark="用于一件代发寻源",
        )
        SourcingAccount.objects.create(
            name="拼多多商家后台",
            platform_code="pinduoduo",
            status=SourcingAccount.STATUS_PENDING,
        )

        OtherAuthorization.objects.create(
            title="物流轨迹回传",
            auth_type="物流",
            status=OtherAuthorization.STATUS_OK,
            credential_hint="***尾号 9021",
        )
        OtherAuthorization.objects.create(
            title="广告账户绑定",
            auth_type="广告",
            status=OtherAuthorization.STATUS_PENDING,
        )

        br_store = Store.objects.filter(site__iexact="BR").first()
        if not br_store:
            br_store = Store.objects.create(
                platform=Platform.objects.get(code="shopee"),
                name="Shopee-BR-税务",
                store_type=Store.STORE_TYPE_REGULAR,
                site="BR",
                group=g_a,
                authorization_status=Store.STATUS_AUTHORIZED,
                authorization_time=timezone.now(),
            )
        BrazilInvoice.objects.create(
            store=br_store,
            invoice_number="BR-NF-2026-0001",
            issue_date=timezone.now().date(),
            amount="1299.90",
            currency="BRL",
            status=BrazilInvoice.STATUS_SUBMITTED,
            notes="演示发票",
        )

        AppNotification.objects.create(
            message="温馨提示：平台正在进行类目迁移，请关注授权状态并及时重新授权受影响店铺。",
            is_active=True,
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"已创建 {len(platforms)} 个平台、分组与演示店铺/货源/发票数据。"
            )
        )
