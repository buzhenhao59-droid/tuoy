from django.db import models
from django.utils import timezone


class Warehouse(models.Model):
    name = models.CharField(max_length=100, verbose_name='仓库名称')
    code = models.CharField(max_length=20, unique=True, verbose_name='仓库编码')
    address = models.CharField(max_length=255, blank=True, verbose_name='地址')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '仓库'
        verbose_name_plural = '仓库管理'

    def __str__(self):
        return self.name


class Supplier(models.Model):
    name = models.CharField(max_length=200, verbose_name='供货商名称')
    code = models.CharField(max_length=50, unique=True, verbose_name='供货商编码')
    type = models.CharField(max_length=50, choices=[('factory', '工厂'), ('trading', '贸易')], verbose_name='供货商类型')
    settlement = models.CharField(max_length=50, choices=[('cash', '现结'), ('monthly', '月结')], verbose_name='结算方式')
    contact = models.CharField(max_length=100, blank=True, verbose_name='联系人')
    phone = models.CharField(max_length=20, blank=True, verbose_name='联系电话')
    address = models.CharField(max_length=255, blank=True, verbose_name='地址')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '供货商'
        verbose_name_plural = '供货商管理'

    def __str__(self):
        return self.name


class Buyer(models.Model):
    name = models.CharField(max_length=200, verbose_name='采购方名称')
    contact = models.CharField(max_length=100, blank=True, verbose_name='联系人')
    phone = models.CharField(max_length=20, blank=True, verbose_name='联系电话')
    address = models.CharField(max_length=255, blank=True, verbose_name='地址')
    email = models.EmailField(blank=True, verbose_name='电子邮箱')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '采购方'
        verbose_name_plural = '采购方管理'

    def __str__(self):
        return self.name


class Product(models.Model):
    sku = models.CharField(max_length=100, unique=True, verbose_name='商品SKU')
    name = models.CharField(max_length=255, verbose_name='商品名称')
    cn_name = models.CharField(max_length=255, blank=True, verbose_name='中文名称')
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='采购价')
    supplier = models.ForeignKey(Supplier, on_delete=models.SET_NULL, null=True, verbose_name='供货商')
    warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True, verbose_name='仓库')
    available_stock = models.IntegerField(default=0, verbose_name='可用库存')
    in_transit = models.IntegerField(default=0, verbose_name='在途库存')
    safety_stock = models.IntegerField(default=0, verbose_name='安全库存')
    sales_7d = models.IntegerField(default=0, verbose_name='近7天销量')
    sales_30d = models.IntegerField(default=0, verbose_name='近30天销量')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '商品'
        verbose_name_plural = '商品管理'

    def __str__(self):
        return f'{self.sku} - {self.name}'


class PurchaseSuggestion(models.Model):
    source = models.CharField(max_length=20, choices=[('oos', '缺货建议'), ('stock', '备货建议'), ('a1688', '1688采购建议')], verbose_name='建议来源')
    status = models.CharField(max_length=20, choices=[('normal', '正常采购'), ('skip', '暂不采购')], verbose_name='状态')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='商品')
    suggest_qty = models.IntegerField(verbose_name='建议数量')
    order_demand = models.IntegerField(default=0, verbose_name='订单需求量')
    platform = models.CharField(max_length=50, blank=True, verbose_name='平台')
    shop = models.CharField(max_length=100, blank=True, verbose_name='店铺')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '采购建议'
        verbose_name_plural = '采购建议管理'

    def __str__(self):
        return f'{self.get_source_display()} - {self.product.sku}'


class PurchaseOrder(models.Model):
    order_no = models.CharField(max_length=100, unique=True, verbose_name='采购单号')
    status = models.CharField(max_length=20, choices=[('draft', '草稿箱'), ('to_submit', '待提交'), ('to_receive', '待收货'), ('done', '已完成'), ('cancel', '已取消/退款')], verbose_name='状态')
    supplier = models.ForeignKey(Supplier, on_delete=models.SET_NULL, null=True, verbose_name='供货商')
    warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True, verbose_name='仓库')
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='采购金额')
    logistics_no = models.CharField(max_length=100, blank=True, verbose_name='物流单号')
    remark = models.TextField(blank=True, verbose_name='备注')
    purchaser = models.CharField(max_length=100, blank=True, verbose_name='采购员')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '采购单'
        verbose_name_plural = '采购单管理'

    def __str__(self):
        return self.order_no


class PurchaseOrderItem(models.Model):
    order = models.ForeignKey(
        PurchaseOrder, on_delete=models.CASCADE, related_name="items", verbose_name="采购单"
    )
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, verbose_name='商品')
    quantity = models.IntegerField(verbose_name='采购数量')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='采购价格')

    class Meta:
        verbose_name = '采购单明细'
        verbose_name_plural = '采购单明细管理'

    def __str__(self):
        return f'{self.order.order_no} - {self.product.sku}'


class PurchaseChangeOrder(models.Model):
    change_no = models.CharField(max_length=100, unique=True, verbose_name='变更单号')
    order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, verbose_name='原采购单')
    status = models.CharField(max_length=20, choices=[('pending', '待审核'), ('approved', '已通过'), ('rejected', '已驳回')], verbose_name='状态')
    amount_old = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='原始金额')
    amount_new = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='变更金额')
    reason = models.TextField(verbose_name='变更原因')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '采购变更单'
        verbose_name_plural = '采购变更单管理'

    def __str__(self):
        return self.change_no


class ReceiptRecord(models.Model):
    receipt_no = models.CharField(max_length=100, unique=True, verbose_name='运单号')
    order = models.ForeignKey(PurchaseOrder, on_delete=models.SET_NULL, null=True, verbose_name='采购单')
    supplier = models.ForeignKey(Supplier, on_delete=models.SET_NULL, null=True, verbose_name='供货商')
    warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True, verbose_name='签收仓库')
    status = models.CharField(max_length=20, choices=[('received', '已签收'), ('unreceived', '未签收')], verbose_name='签收状态')
    received_at = models.DateTimeField(null=True, blank=True, verbose_name='签收时间')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '签收记录'
        verbose_name_plural = '签收记录管理'

    def __str__(self):
        return self.receipt_no


class ReceiptItem(models.Model):
    record = models.ForeignKey(
        ReceiptRecord, on_delete=models.CASCADE, related_name="items", verbose_name="签收记录"
    )
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, verbose_name='商品')
    receive_qty = models.IntegerField(verbose_name='签收数量')

    class Meta:
        verbose_name = '签收明细'
        verbose_name_plural = '签收明细管理'

    def __str__(self):
        return f'{self.record.receipt_no} - {self.product.sku}'


class ReceiptException(models.Model):
    purchase_order_no = models.CharField(max_length=100, verbose_name='采购单号')
    receipt_no = models.CharField(max_length=100, verbose_name='运单号')
    warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True, verbose_name='异常仓库')
    exception_type = models.CharField(max_length=20, choices=[('oos', '缺货异常'), ('qty', '数量异常')], verbose_name='异常类型')
    exception_reason = models.TextField(verbose_name='异常原因')
    status = models.CharField(max_length=20, choices=[('pending', '待处理'), ('done', '已处理')], verbose_name='异常状态')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '收货异常'
        verbose_name_plural = '收货异常管理'

    def __str__(self):
        return f'{self.purchase_order_no} - {self.get_exception_type_display()}'


class Account(models.Model):
    account_type = models.CharField(max_length=100, verbose_name='账号类型')
    invoicer = models.CharField(max_length=100, verbose_name='开票人')
    invoice_type = models.CharField(max_length=100, verbose_name='开票卡类型')
    card_type = models.CharField(max_length=100, verbose_name='卡类型')
    stats_status = models.CharField(max_length=100, verbose_name='统计状态')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '账号'
        verbose_name_plural = '账号管理'

    def __str__(self):
        return self.account_type


class PayApproval(models.Model):
    apply_no = models.CharField(max_length=100, unique=True, verbose_name='申请单号')
    amount = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='付款金额')
    purpose = models.CharField(max_length=100, choices=[('goods', '采购货款'), ('service', '服务费用')], verbose_name='付款用途')
    approval_status = models.CharField(max_length=20, choices=[('pending', '待审批'), ('approved', '已通过'), ('rejected', '已驳回')], verbose_name='审批状态')
    status = models.CharField(max_length=20, choices=[('to_pay', '待付款'), ('paid', '已付款'), ('cancel', '已取消')], verbose_name='状态')
    related_biz = models.CharField(max_length=255, blank=True, verbose_name='关联业务')
    pay_method = models.CharField(max_length=50, choices=[('bank', '银行卡'), ('alipay', '支付宝'), ('wechat', '微信')], verbose_name='付款方式')
    receive_account = models.CharField(max_length=255, verbose_name='收款账户')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '付款审批'
        verbose_name_plural = '付款审批管理'

    def __str__(self):
        return self.apply_no


class Receipt(models.Model):
    receipt_no = models.CharField(max_length=100, unique=True, verbose_name='单号')
    amount = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='收款金额')
    receipt_type = models.CharField(max_length=50, choices=[('goods', '货款'), ('service', '服务费')], verbose_name='收款类型')
    related_biz = models.CharField(max_length=255, blank=True, verbose_name='关联业务')
    source_type = models.CharField(max_length=50, choices=[('system', '系统生成'), ('manual', '手工录入')], verbose_name='来源类型')
    status = models.CharField(max_length=20, choices=[('to_receive', '待收款'), ('received', '已到账')], verbose_name='状态')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        verbose_name = '收款登记'
        verbose_name_plural = '收款登记管理'

    def __str__(self):
        return self.receipt_no


class AccountStatement(models.Model):
    biz_no = models.CharField(max_length=100, verbose_name='业务单号')
    biz_category = models.CharField(max_length=50, choices=[('purchase', '采购'), ('receipt', '收款'), ('other', '其它')], verbose_name='业务分类')
    type = models.CharField(max_length=20, choices=[('income', '收入'), ('expense', '支出')], verbose_name='类型')
    account_name = models.CharField(max_length=100, verbose_name='账户')
    amount = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='金额')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')

    class Meta:
        verbose_name = '收支明细'
        verbose_name_plural = '收支明细管理'

    def __str__(self):
        return self.biz_no

