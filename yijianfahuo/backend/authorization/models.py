from django.db import models
from django.utils import timezone


class Platform(models.Model):
    code = models.SlugField("平台代码", unique=True, max_length=64)
    name = models.CharField("名称", max_length=100)
    logo_url = models.URLField("Logo URL", blank=True)
    sort_order = models.PositiveIntegerField("排序", default=0)
    is_active = models.BooleanField("启用", default=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "电商平台"
        verbose_name_plural = verbose_name

    def __str__(self):
        return self.name


class StoreGroup(models.Model):
    name = models.CharField("分组名称", max_length=100)
    description = models.TextField("说明", blank=True)
    sort_order = models.PositiveIntegerField("排序", default=0)
    created_at = models.DateTimeField("创建时间", auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "店铺分组"
        verbose_name_plural = verbose_name

    def __str__(self):
        return self.name


class Store(models.Model):
    STORE_TYPE_REGULAR = "regular"
    STORE_TYPE_GLOBAL = "global"
    STORE_TYPE_CHOICES = [
        (STORE_TYPE_REGULAR, "普通店铺"),
        (STORE_TYPE_GLOBAL, "全球店"),
    ]

    STATUS_PENDING = "pending"
    STATUS_AUTHORIZED = "authorized"
    STATUS_EXPIRED = "expired"
    STATUS_ERROR = "error"
    STATUS_CHOICES = [
        (STATUS_PENDING, "待授权"),
        (STATUS_AUTHORIZED, "已授权"),
        (STATUS_EXPIRED, "已过期"),
        (STATUS_ERROR, "异常"),
    ]

    platform = models.ForeignKey(
        Platform,
        on_delete=models.CASCADE,
        related_name="stores",
        verbose_name="平台",
    )
    name = models.CharField("店铺名称", max_length=200)
    external_id = models.CharField("平台店铺ID", max_length=120, blank=True)
    store_type = models.CharField(
        "店铺类型",
        max_length=16,
        choices=STORE_TYPE_CHOICES,
        default=STORE_TYPE_REGULAR,
    )
    global_store = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="sub_stores",
        verbose_name="所属全球店",
    )
    site = models.CharField("站点", max_length=32, blank=True)
    category_level = models.CharField("类目等级", max_length=64, blank=True)
    group = models.ForeignKey(
        StoreGroup,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="stores",
        verbose_name="分组",
    )
    alias = models.CharField("店铺别名", max_length=200, blank=True)
    authorization_time = models.DateTimeField("授权时间", null=True, blank=True)
    authorization_status = models.CharField(
        "授权状态",
        max_length=16,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )
    needs_reauthorization = models.BooleanField("需重新授权", default=False)
    sort_order = models.PositiveIntegerField("列表排序", default=0)
    created_at = models.DateTimeField("创建时间", auto_now_add=True)
    updated_at = models.DateTimeField("更新时间", auto_now=True)

    class Meta:
        ordering = ["sort_order", "-id"]
        verbose_name = "授权店铺"
        verbose_name_plural = verbose_name
        indexes = [
            models.Index(fields=["platform", "authorization_status"]),
            models.Index(fields=["store_type"]),
        ]

    def __str__(self):
        return self.name


class AuthorizationToken(models.Model):
    store = models.OneToOneField(
        Store,
        on_delete=models.CASCADE,
        related_name="auth_token",
        verbose_name="店铺",
    )
    access_token = models.TextField("Access Token", blank=True)
    refresh_token = models.TextField("Refresh Token", blank=True)
    expires_at = models.DateTimeField("过期时间", null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "授权令牌"
        verbose_name_plural = verbose_name


class SourcingAccount(models.Model):
    STATUS_PENDING = "pending"
    STATUS_OK = "authorized"
    STATUS_EXPIRED = "expired"
    STATUS_CHOICES = [
        (STATUS_PENDING, "待授权"),
        (STATUS_OK, "已授权"),
        (STATUS_EXPIRED, "已过期"),
    ]

    name = models.CharField("账号名称", max_length=200)
    platform_code = models.CharField("平台", max_length=64)
    login_account = models.CharField("登录账号", max_length=200, blank=True)
    status = models.CharField(
        max_length=16,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )
    authorized_at = models.DateTimeField("授权时间", null=True, blank=True)
    remark = models.TextField("备注", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-id"]
        verbose_name = "货源账号"
        verbose_name_plural = verbose_name


class OtherAuthorization(models.Model):
    STATUS_PENDING = "pending"
    STATUS_OK = "ok"
    STATUS_ERROR = "error"
    STATUS_CHOICES = [
        (STATUS_PENDING, "待完成"),
        (STATUS_OK, "正常"),
        (STATUS_ERROR, "异常"),
    ]

    title = models.CharField("名称", max_length=200)
    auth_type = models.CharField("授权类型", max_length=64)
    status = models.CharField(
        max_length=16,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )
    credential_hint = models.CharField("凭证摘要(脱敏)", max_length=200, blank=True)
    extra = models.JSONField("扩展", default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-id"]
        verbose_name = "其他授权"
        verbose_name_plural = verbose_name


class BrazilInvoice(models.Model):
    STATUS_DRAFT = "draft"
    STATUS_SUBMITTED = "submitted"
    STATUS_PAID = "paid"
    STATUS_CHOICES = [
        (STATUS_DRAFT, "草稿"),
        (STATUS_SUBMITTED, "已提交"),
        (STATUS_PAID, "已付款"),
    ]

    store = models.ForeignKey(
        Store,
        on_delete=models.CASCADE,
        related_name="brazil_invoices",
        verbose_name="关联店铺",
    )
    invoice_number = models.CharField("发票号", max_length=100)
    issue_date = models.DateField("开票日期")
    amount = models.DecimalField("金额", max_digits=14, decimal_places=2)
    currency = models.CharField("币种", max_length=8, default="BRL")
    status = models.CharField(
        max_length=16,
        choices=STATUS_CHOICES,
        default=STATUS_DRAFT,
    )
    notes = models.TextField("备注", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-issue_date", "-id"]
        verbose_name = "海外发票"
        verbose_name_plural = verbose_name


class AppNotification(models.Model):
    message = models.TextField("内容")
    is_active = models.BooleanField("启用", default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-id"]
        verbose_name = "系统提醒"
        verbose_name_plural = verbose_name
