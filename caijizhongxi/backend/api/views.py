import random
from datetime import datetime

from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from api.models import (
    Warehouse, Supplier, Buyer, Product, PurchaseSuggestion, 
    PurchaseOrder, PurchaseOrderItem, PurchaseChangeOrder, 
    ReceiptRecord, ReceiptItem, ReceiptException, 
    Account, PayApproval, Receipt, AccountStatement
)
from django.db.models import Prefetch

from api.repositories.purchase import purchase_orders_base_qs


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({"ok": True})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    username = ""
    try:
        username = getattr(request.user, "username", "") or ""
    except Exception:
        username = ""
    try:
        if not username and hasattr(request, "auth") and request.auth:
            username = str(getattr(request.auth, "get", lambda _k, _d=None: _d)("username", "") or "")
    except Exception:
        pass
    return Response({"id": str(getattr(request.user, "id", "")), "username": username})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_resource(request, resource: str):
    # 统一的“占位数据接口”，用于前端不同模块页先跑通
    return Response(
        {
            "resource": resource,
            "items": [],
        }
    )


def _coerce_int(v, default: int):
    try:
        return int(v)
    except Exception:
        return default


def _source_label(source: str) -> str:
    if source == "oos":
        return "缺货建议"
    if source == "stock":
        return "备货建议"
    if source == "a1688":
        return "1688采购建议"
    return "采购建议"


def _build_fake_suggestions(source: str, status: str, size: int = 57):
    # 用于联调的“可重复”伪数据（不入库）。后续接 MySQL 模型时替换这里。
    rng = random.Random(f"{source}:{status}")
    items = []
    for i in range(size):
        base = 10000 + i
        sku = f"SKU{base}"
        supplier = rng.choice(["供货商A", "供货商B", "供货商C", "供货商D"])
        warehouse = rng.choice(["上海仓", "广州仓", "义乌仓"])
        available = rng.randint(0, 120)
        in_transit = rng.randint(0, 60)
        order_demand = rng.randint(0, 80) if source != "a1688" else rng.randint(0, 40)
        sales_7 = rng.randint(0, 120)
        sales_30 = sales_7 + rng.randint(0, 280)

        # source 决定建议数量偏好
        if source == "oos":
            suggest = max(0, order_demand - available) + rng.randint(0, 10)
        elif source == "stock":
            suggest = rng.randint(0, 60)
        else:
            suggest = rng.randint(0, 40)

        purchase_price = round(rng.uniform(3.5, 58.0), 2)
        items.append(
            {
                "id": f"{source}-{status}-{base}",
                "sku": sku,
                "name": f"商品 {base}（{_source_label(source)}）",
                "supplier": supplier,
                "purchasePrice": purchase_price,
                "warehouse": warehouse,
                "availableStock": available,
                "inTransit": in_transit,
                "orderDemand": order_demand,
                "sales7d": sales_7,
                "sales30d": sales_30,
                "suggestQty": suggest,
                "status": status,
            }
        )
    return items


def _apply_filters(items, qp):
    # 与前端筛选表单字段保持一致；这里做最基础的模糊匹配/数值条件解析。
    def contains(hay, needle):
        return needle.lower() in str(hay).lower()

    platform = (qp.get("platform") or "").strip()
    shop = (qp.get("shop") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    supplier = (qp.get("supplier") or "").strip()
    sku = (qp.get("sku") or "").strip()
    cn_name = (qp.get("cnName") or "").strip()
    available_stock = (qp.get("availableStock") or "").strip()
    suggest_qty = (qp.get("suggestQty") or "").strip()

    # 平台/店铺目前无真实字段，仅保留参数不影响结果（占位）
    _ = platform, shop

    out = items
    if warehouse:
        out = [x for x in out if contains(x.get("warehouse"), warehouse)]
    if supplier:
        out = [x for x in out if contains(x.get("supplier"), supplier)]
    if sku:
        out = [x for x in out if contains(x.get("sku"), sku)]
    if cn_name:
        out = [x for x in out if contains(x.get("name"), cn_name)]

    def parse_simple_condition(expr: str):
        # 支持: >=10, >0, <=5, <2, =3, 3
        s = expr.replace(" ", "")
        ops = [">=", "<=", ">", "<", "="]
        for op in ops:
            if s.startswith(op):
                return op, _coerce_int(s[len(op) :], None)
        return "=", _coerce_int(s, None)

    if available_stock:
        op, n = parse_simple_condition(available_stock)
        if n is not None:
            if op == ">=":
                out = [x for x in out if x.get("availableStock", 0) >= n]
            elif op == "<=":
                out = [x for x in out if x.get("availableStock", 0) <= n]
            elif op == ">":
                out = [x for x in out if x.get("availableStock", 0) > n]
            elif op == "<":
                out = [x for x in out if x.get("availableStock", 0) < n]
            else:
                out = [x for x in out if x.get("availableStock", 0) == n]

    if suggest_qty:
        op, n = parse_simple_condition(suggest_qty)
        if n is not None:
            if op == ">=":
                out = [x for x in out if x.get("suggestQty", 0) >= n]
            elif op == "<=":
                out = [x for x in out if x.get("suggestQty", 0) <= n]
            elif op == ">":
                out = [x for x in out if x.get("suggestQty", 0) > n]
            elif op == "<":
                out = [x for x in out if x.get("suggestQty", 0) < n]
            else:
                out = [x for x in out if x.get("suggestQty", 0) == n]

    return out


def _build_fake_purchase_orders(status: str, size: int = 0):
    # 采购单页当前截图为空态；默认返回空。你需要演示数据时，把 size 传 >0 即可。
    rng = random.Random(f"purchase-orders:{status}")
    items = []
    for i in range(size):
        base = 20000 + i
        order_no = f"PO{base}"
        sku = f"SKU{10000 + i}"
        amount = round(rng.uniform(80, 5200), 2)
        rel_orders = rng.randint(0, 120)
        recv = rng.randint(0, rel_orders) if rel_orders else 0
        items.append(
            {
                "id": f"{status}-{base}",
                "orderNo": order_no,
                "sku": sku,
                "name": f"采购单商品 {base}",
                "amount": amount,
                "relatedOrderCount": rel_orders,
                "receiveProgress": {"received": recv, "total": rel_orders},
                "remark": "",
                "status": status,
            }
        )
    return items


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_orders_list(request):
    """
    采购单列表
    - query: status=all|draft|to_submit|to_receive|done|cancel
    - 分页: page, pageSize
    - 筛选: orderNo/sku/cnName/warehouse/supplier/logisticsNo/remark/purchaser/dateFrom/dateTo
    """
    qp = request.query_params
    status = (qp.get("status") or "all").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    queryset = purchase_orders_base_qs()
    if status != "all":
        queryset = queryset.filter(status=status)

    # 应用筛选
    order_no = (qp.get("orderNo") or "").strip()
    sku = (qp.get("sku") or "").strip()
    cn_name = (qp.get("cnName") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    supplier = (qp.get("supplier") or "").strip()
    logistics_no = (qp.get("logisticsNo") or "").strip()
    remark = (qp.get("remark") or "").strip()
    purchaser = (qp.get("purchaser") or "").strip()

    if order_no:
        queryset = queryset.filter(order_no__icontains=order_no)
    if logistics_no:
        queryset = queryset.filter(logistics_no__icontains=logistics_no)
    if remark:
        queryset = queryset.filter(remark__icontains=remark)
    if purchaser:
        queryset = queryset.filter(purchaser__icontains=purchaser)
    if warehouse:
        queryset = queryset.filter(warehouse__name__icontains=warehouse)
    if supplier:
        queryset = queryset.filter(supplier__name__icontains=supplier)
    if sku:
        queryset = queryset.filter(items__product__sku__icontains=sku).distinct()
    if cn_name:
        queryset = queryset.filter(items__product__cn_name__icontains=cn_name).distinct()

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for order in queryset:
        # 获取采购单明细
        order_items = order.items.all()
        # 构建商品信息
        goods_info = []
        for item in order_items:
            goods_info.append({
                "sku": item.product.sku,
                "name": item.product.name,
                "quantity": item.quantity,
                "price": float(item.price)
            })
        # 计算关联订单总量和收货进度
        related_order_count = sum(item.quantity for item in order_items)
        # 这里简化处理，实际应该从收货记录中获取
        receive_progress = {
            "received": related_order_count // 2,  # 模拟已收货一半
            "total": related_order_count
        }
        items.append({
            "id": order.id,
            "orderNo": order.order_no,
            "amount": float(order.amount),
            "relatedOrderCount": related_order_count,
            "receiveProgress": receive_progress,
            "remark": order.remark,
            "status": order.status,
            "goods": goods_info
        })

    return Response(
        {
            "status": status,
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_orders_counts(request):
    # 查询数据库
    counts = {
        "all": PurchaseOrder.objects.count(),
        "draft": PurchaseOrder.objects.filter(status="draft").count(),
        "to_submit": PurchaseOrder.objects.filter(status="to_submit").count(),
        "to_receive": PurchaseOrder.objects.filter(status="to_receive").count(),
        "done": PurchaseOrder.objects.filter(status="done").count(),
        "cancel": PurchaseOrder.objects.filter(status="cancel").count(),
    }
    return Response(counts)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def purchase_orders_action(request):
    """
    采购单按钮动作统一入口：
    - create / batch_print / import_export
    """
    data = request.data or {}
    action = (data.get("action") or "").strip()
    ids = data.get("ids") or []
    payload = data.get("payload") or {}

    if action not in {"create", "batch_print", "import_export"}:
        return Response({"ok": False, "error": "unknown_action", "action": action}, status=400)

    # 处理具体动作
    if action == "create":
        # 实现创建采购单的逻辑
        # 这里只是一个示例，实际逻辑需要根据业务需求实现
        order = PurchaseOrder.objects.create(
            order_no=f"PO{datetime.now().strftime('%Y%m%d%H%M%S')}",
            status="draft",
            amount=0,
            purchaser="系统生成"
        )

    # 其他动作的处理
    # ...

    return Response(
        {
            "ok": True,
            "action": action,
            "idsCount": len(ids) if isinstance(ids, list) else 0,
            "payload": payload,
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_change_orders_list(request):
    """
    采购变更单列表
    - query: status=all|pending|approved|rejected
    - 分页: page, pageSize
    - 筛选: warehouse/supplier/changeNo/orderNo/sku/cnName/dateFrom/dateTo/remark
    """
    qp = request.query_params
    status = (qp.get("status") or "all").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    if status == "all":
        queryset = PurchaseChangeOrder.objects.all()
    else:
        queryset = PurchaseChangeOrder.objects.filter(status=status)

    # 应用筛选
    change_no = (qp.get("changeNo") or "").strip()
    order_no = (qp.get("orderNo") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    supplier = (qp.get("supplier") or "").strip()
    sku = (qp.get("sku") or "").strip()
    cn_name = (qp.get("cnName") or "").strip()

    if change_no:
        queryset = queryset.filter(change_no__icontains=change_no)
    if order_no:
        queryset = queryset.filter(order__order_no__icontains=order_no)
    if warehouse:
        queryset = queryset.filter(order__warehouse__name__icontains=warehouse)
    if supplier:
        queryset = queryset.filter(order__supplier__name__icontains=supplier)
    if sku:
        queryset = queryset.filter(order__items__product__sku__icontains=sku).distinct()
    if cn_name:
        queryset = queryset.filter(order__items__product__cn_name__icontains=cn_name).distinct()

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for change_order in queryset:
        order = change_order.order
        # 获取采购单商品信息
        goods_info = []
        for item in order.items.all():
            goods_info.append({
                "sku": item.product.sku,
                "name": item.product.name
            })
        items.append({
            "id": change_order.id,
            "changeNo": change_order.change_no,
            "orderNo": order.order_no,
            "goods": goods_info,
            "amountOld": float(change_order.amount_old),
            "amountNew": float(change_order.amount_new),
            "reason": change_order.reason,
            "status": change_order.status
        })

    return Response(
        {
            "status": status,
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_change_orders_counts(request):
    # 查询数据库
    counts = {
        "all": PurchaseChangeOrder.objects.count(),
        "pending": PurchaseChangeOrder.objects.filter(status="pending").count(),
        "approved": PurchaseChangeOrder.objects.filter(status="approved").count(),
        "rejected": PurchaseChangeOrder.objects.filter(status="rejected").count(),
    }
    return Response(counts)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def receipt_stock_in_query(request):
    """
    签收入库查询
    query: q=运单号/采购单号
    """
    q = (request.query_params.get("q") or "").strip()
    # 查询运单号或采购单号
    items = []
    if q:
        # 查找运单号
        receipt_records = ReceiptRecord.objects.filter(receipt_no__icontains=q)
        # 查找采购单号
        if not receipt_records.exists():
            receipt_records = ReceiptRecord.objects.filter(order__order_no__icontains=q)
        # 构建响应数据
        for record in receipt_records:
            record_items = record.items.all()
            for item in record_items:
                items.append({
                    "id": item.id,
                    "receiptNo": record.receipt_no,
                    "orderNo": record.order.order_no if record.order else "",
                    "sku": item.product.sku,
                    "name": item.product.name,
                    "expectedQty": item.receive_qty,  # 这里简化处理，实际应该从采购单中获取
                    "actualQty": item.receive_qty
                })
    return Response({"ok": True, "query": q, "items": items})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def receipt_records_list(request):
    """
    签收记录列表
    query 参数：
    - purchaseOrderNo / receiptNo / supplier / warehouse
    - sku / cnName / status / dateFrom / dateTo
    - page / pageSize
    """
    qp = request.query_params
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    queryset = ReceiptRecord.objects.all().select_related(
        "order", "supplier", "warehouse"
    ).prefetch_related(Prefetch("items", queryset=ReceiptItem.objects.select_related("product")))

    # 应用筛选
    purchase_order_no = (qp.get("purchaseOrderNo") or "").strip()
    receipt_no = (qp.get("receiptNo") or "").strip()
    supplier = (qp.get("supplier") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    sku = (qp.get("sku") or "").strip()
    cn_name = (qp.get("cnName") or "").strip()
    status = (qp.get("status") or "").strip()

    if purchase_order_no:
        queryset = queryset.filter(order__order_no__icontains=purchase_order_no)
    if receipt_no:
        queryset = queryset.filter(receipt_no__icontains=receipt_no)
    if supplier:
        queryset = queryset.filter(supplier__name__icontains=supplier)
    if warehouse:
        queryset = queryset.filter(warehouse__name__icontains=warehouse)
    if sku:
        queryset = queryset.filter(items__product__sku__icontains=sku).distinct()
    if cn_name:
        queryset = queryset.filter(items__product__cn_name__icontains=cn_name).distinct()
    if status:
        queryset = queryset.filter(status=status)

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for record in queryset:
        record_items = record.items.all()
        # 构建商品信息
        goods_info = []
        for item in record_items:
            goods_info.append({
                "sku": item.product.sku,
                "name": item.product.name,
                "receiveQty": item.receive_qty
            })
        items.append({
            "id": record.id,
            "receiptNo": record.receipt_no,
            "purchaseOrderNo": record.order.order_no if record.order else "",
            "supplier": record.supplier.name if record.supplier else "",
            "warehouse": record.warehouse.name if record.warehouse else "",
            "status": record.status,
            "receivedAt": record.received_at.isoformat() if record.received_at else "",
            "goods": goods_info
        })

    return Response(
        {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def receipt_exceptions_counts(request):
    # 查询数据库
    counts = {
        "all": ReceiptException.objects.count(),
        "pending": ReceiptException.objects.filter(status="pending").count(),
        "done": ReceiptException.objects.filter(status="done").count(),
    }
    return Response(counts)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def receipt_exceptions_list(request):
    """
    收货异常列表
    query:
    - status=all|pending|done
    - page/pageSize
    - purchaseOrderNo/receiptNo/warehouse/exceptionType/supplier/sku/cnName/dateFrom/dateTo
    """
    qp = request.query_params
    status = (qp.get("status") or "all").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    if status == "all":
        queryset = ReceiptException.objects.all()
    else:
        queryset = ReceiptException.objects.filter(status=status)

    # 应用筛选
    purchase_order_no = (qp.get("purchaseOrderNo") or "").strip()
    receipt_no = (qp.get("receiptNo") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    exception_type = (qp.get("exceptionType") or "").strip()
    supplier = (qp.get("supplier") or "").strip()

    if purchase_order_no:
        queryset = queryset.filter(purchase_order_no__icontains=purchase_order_no)
    if receipt_no:
        queryset = queryset.filter(receipt_no__icontains=receipt_no)
    if warehouse:
        queryset = queryset.filter(warehouse__name__icontains=warehouse)
    if exception_type:
        queryset = queryset.filter(exception_type=exception_type)
    # ReceiptException 当前模型没有 supplier/sku/cnName 等字段，先保持兼容：
    # - supplier 参数先忽略，不影响返回；后续若要支持需要补充关联关系或冗余字段。

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for exception in queryset:
        items.append({
            "id": exception.id,
            "purchaseOrderNo": exception.purchase_order_no,
            "receiptNo": exception.receipt_no,
            "warehouse": exception.warehouse.name if exception.warehouse else "",
            "exceptionType": exception.exception_type,
            "exceptionReason": exception.exception_reason,
            "status": exception.status
        })

    return Response(
        {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def supply_suppliers_list(request):
    """
    供货商管理列表
    query:
    - name / type / settlement
    - page / pageSize
    """
    qp = request.query_params
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    queryset = Supplier.objects.all()

    # 应用筛选
    name = (qp.get("name") or "").strip()
    type_ = (qp.get("type") or "").strip()
    settlement = (qp.get("settlement") or "").strip()

    if name:
        queryset = queryset.filter(name__icontains=name)
    if type_:
        queryset = queryset.filter(type=type_)
    if settlement:
        queryset = queryset.filter(settlement=settlement)

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for supplier in queryset:
        items.append({
            "id": supplier.id,
            "name": supplier.name,
            "code": supplier.code,
            "type": supplier.type,
            "settlement": supplier.settlement,
            "contact": supplier.contact,
            "phone": supplier.phone,
            "address": supplier.address,
            "createdAt": supplier.created_at.isoformat()
        })

    return Response(
        {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def supply_suppliers_action(request):
    """
    供货商管理按钮动作：
    - create / batch_delete / export / import / refresh / print_header_settings
    """
    data = request.data or {}
    action = (data.get("action") or "").strip()
    ids = data.get("ids") or []
    payload = data.get("payload") or {}

    if action not in {
        "create",
        "batch_delete",
        "export",
        "import",
        "refresh",
        "print_header_settings",
    }:
        return Response({"ok": False, "error": "unknown_action", "action": action}, status=400)

    # 处理具体动作
    if action == "create":
        # 实现创建供货商的逻辑
        if payload:
            Supplier.objects.create(
                name=payload.get("name", ""),
                code=payload.get("code", ""),
                type=payload.get("type", "factory"),
                settlement=payload.get("settlement", "cash"),
                contact=payload.get("contact", ""),
                phone=payload.get("phone", ""),
                address=payload.get("address", "")
            )
    elif action == "batch_delete":
        # 实现批量删除供货商的逻辑
        if ids:
            Supplier.objects.filter(id__in=ids).delete()

    return Response(
        {
            "ok": True,
            "action": action,
            "idsCount": len(ids) if isinstance(ids, list) else 0,
            "payload": payload,
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def supply_buyers_list(request):
    """
    采购方管理列表
    query:
    - name
    - page / pageSize
    """
    qp = request.query_params
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    queryset = Buyer.objects.all()

    # 应用筛选
    name = (qp.get("name") or "").strip()
    if name:
        queryset = queryset.filter(name__icontains=name)

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for buyer in queryset:
        items.append({
            "id": buyer.id,
            "name": buyer.name,
            "contact": buyer.contact,
            "phone": buyer.phone,
            "address": buyer.address,
            "email": buyer.email,
            "createdAt": buyer.created_at.isoformat()
        })

    return Response(
        {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def supply_buyers_action(request):
    """
    采购方管理按钮动作：
    - create / batch_delete
    """
    data = request.data or {}
    action = (data.get("action") or "").strip()
    ids = data.get("ids") or []
    payload = data.get("payload") or {}

    if action not in {"create", "batch_delete"}:
        return Response({"ok": False, "error": "unknown_action", "action": action}, status=400)

    # 处理具体动作
    if action == "create":
        # 实现创建采购方的逻辑
        if payload:
            Buyer.objects.create(
                name=payload.get("name", ""),
                contact=payload.get("contact", ""),
                phone=payload.get("phone", ""),
                address=payload.get("address", ""),
                email=payload.get("email", "")
            )
    elif action == "batch_delete":
        # 实现批量删除采购方的逻辑
        if ids:
            Buyer.objects.filter(id__in=ids).delete()

    return Response(
        {
            "ok": True,
            "action": action,
            "idsCount": len(ids) if isinstance(ids, list) else 0,
            "payload": payload,
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_suggestions_list(request):
    """
    采购建议列表（缺货/备货/1688），用于前端页面跑通：
    - query: source=oos|stock|a1688, status=normal|skip
    - 分页: page, pageSize
    - 筛选: platform/shop/warehouse/supplier/sku/cnName/availableStock/suggestQty
    """
    qp = request.query_params
    source = (qp.get("source") or "oos").strip()
    status = (qp.get("status") or "normal").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    # 查询数据库
    queryset = PurchaseSuggestion.objects.filter(source=source, status=status)

    # 应用筛选
    platform = (qp.get("platform") or "").strip()
    shop = (qp.get("shop") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    supplier = (qp.get("supplier") or "").strip()
    sku = (qp.get("sku") or "").strip()
    cn_name = (qp.get("cnName") or "").strip()
    available_stock = (qp.get("availableStock") or "").strip()
    suggest_qty = (qp.get("suggestQty") or "").strip()

    if warehouse:
        queryset = queryset.filter(product__warehouse__name__icontains=warehouse)
    if supplier:
        queryset = queryset.filter(product__supplier__name__icontains=supplier)
    if sku:
        queryset = queryset.filter(product__sku__icontains=sku)
    if cn_name:
        queryset = queryset.filter(product__cn_name__icontains=cn_name)

    # 处理数值条件
    def parse_simple_condition(expr: str):
        s = expr.replace(" ", "")
        ops = [">=", "<=", ">", "<", "="]
        for op in ops:
            if s.startswith(op):
                return op, _coerce_int(s[len(op) :], None)
        return "=", _coerce_int(s, None)

    if available_stock:
        op, n = parse_simple_condition(available_stock)
        if n is not None:
            if op == ">=":
                queryset = queryset.filter(product__available_stock__gte=n)
            elif op == "<=":
                queryset = queryset.filter(product__available_stock__lte=n)
            elif op == ">":
                queryset = queryset.filter(product__available_stock__gt=n)
            elif op == "<":
                queryset = queryset.filter(product__available_stock__lt=n)
            else:
                queryset = queryset.filter(product__available_stock__exact=n)

    if suggest_qty:
        op, n = parse_simple_condition(suggest_qty)
        if n is not None:
            if op == ">=":
                queryset = queryset.filter(suggest_qty__gte=n)
            elif op == "<=":
                queryset = queryset.filter(suggest_qty__lte=n)
            elif op == ">":
                queryset = queryset.filter(suggest_qty__gt=n)
            elif op == "<":
                queryset = queryset.filter(suggest_qty__lt=n)
            else:
                queryset = queryset.filter(suggest_qty__exact=n)

    # 计算总数
    total = queryset.count()

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    queryset = queryset[start:end]

    # 构建响应数据
    items = []
    for suggestion in queryset:
        product = suggestion.product
        items.append({
            "id": suggestion.id,
            "sku": product.sku,
            "name": product.name,
            "supplier": product.supplier.name if product.supplier else "",
            "purchasePrice": float(product.purchase_price),
            "warehouse": product.warehouse.name if product.warehouse else "",
            "availableStock": product.available_stock,
            "inTransit": product.in_transit,
            "orderDemand": suggestion.order_demand,
            "sales7d": product.sales_7d,
            "sales30d": product.sales_30d,
            "suggestQty": suggestion.suggest_qty,
            "status": suggestion.status,
        })

    return Response(
        {
            "source": source,
            "status": status,
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
            "serverTime": datetime.utcnow().isoformat() + "Z",
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def purchase_suggestions_counts(request):
    qp = request.query_params
    source = (qp.get("source") or "oos").strip()

    # 查询数据库
    normal_queryset = PurchaseSuggestion.objects.filter(source=source, status="normal")
    skip_queryset = PurchaseSuggestion.objects.filter(source=source, status="skip")

    # 应用筛选
    platform = (qp.get("platform") or "").strip()
    shop = (qp.get("shop") or "").strip()
    warehouse = (qp.get("warehouse") or "").strip()
    supplier = (qp.get("supplier") or "").strip()
    sku = (qp.get("sku") or "").strip()
    cn_name = (qp.get("cnName") or "").strip()
    available_stock = (qp.get("availableStock") or "").strip()
    suggest_qty = (qp.get("suggestQty") or "").strip()

    # 平台/店铺目前无真实字段，仅保留参数不影响结果（占位）
    _ = platform, shop

    def apply_suggestion_filters(queryset):
        if warehouse:
            queryset = queryset.filter(product__warehouse__name__icontains=warehouse)
        if supplier:
            queryset = queryset.filter(product__supplier__name__icontains=supplier)
        if sku:
            queryset = queryset.filter(product__sku__icontains=sku)
        if cn_name:
            queryset = queryset.filter(product__cn_name__icontains=cn_name)

        def parse_simple_condition(expr: str):
            s = expr.replace(" ", "")
            ops = [">=", "<=", ">", "<", "="]
            for op in ops:
                if s.startswith(op):
                    return op, _coerce_int(s[len(op) :], None)
            return "=", _coerce_int(s, None)

        if available_stock:
            op, n = parse_simple_condition(available_stock)
            if n is not None:
                if op == ">=":
                    queryset = queryset.filter(product__available_stock__gte=n)
                elif op == "<=":
                    queryset = queryset.filter(product__available_stock__lte=n)
                elif op == ">":
                    queryset = queryset.filter(product__available_stock__gt=n)
                elif op == "<":
                    queryset = queryset.filter(product__available_stock__lt=n)
                else:
                    queryset = queryset.filter(product__available_stock__exact=n)

        if suggest_qty:
            op, n = parse_simple_condition(suggest_qty)
            if n is not None:
                if op == ">=":
                    queryset = queryset.filter(suggest_qty__gte=n)
                elif op == "<=":
                    queryset = queryset.filter(suggest_qty__lte=n)
                elif op == ">":
                    queryset = queryset.filter(suggest_qty__gt=n)
                elif op == "<":
                    queryset = queryset.filter(suggest_qty__lt=n)
                else:
                    queryset = queryset.filter(suggest_qty__exact=n)
        return queryset

    normal_queryset = apply_suggestion_filters(normal_queryset)
    skip_queryset = apply_suggestion_filters(skip_queryset)

    return Response(
        {
            "source": source,
            "normal": normal_queryset.count(),
            "skip": skip_queryset.count(),
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def purchase_suggestions_action(request):
    """
    前端按钮动作统一入口：create_order / edit_qty / safety_stock / export / update_goods
    body: { action: string, source?: string, ids?: string[], payload?: object }
    """
    data = request.data or {}
    action = (data.get("action") or "").strip()
    source = (data.get("source") or "").strip()
    ids = data.get("ids") or []
    payload = data.get("payload") or {}

    if action not in {
        "create_order",
        "edit_qty",
        "safety_stock",
        "group_supplier",
        "group_sku",
        "suggest_settings",
        "export",
        "update_goods",
        "authorize_1688",
    }:
        return Response({"ok": False, "error": "unknown_action", "action": action}, status=400)

    # 处理具体动作
    if action == "create_order":
        # 实现生成采购单的逻辑
        # 这里只是一个示例，实际逻辑需要根据业务需求实现
        if ids:
            suggestions = PurchaseSuggestion.objects.filter(id__in=ids)
            for suggestion in suggestions:
                # 创建采购单
                order = PurchaseOrder.objects.create(
                    order_no=f"PO{datetime.now().strftime('%Y%m%d%H%M%S')}",
                    status="draft",
                    supplier=suggestion.product.supplier,
                    warehouse=suggestion.product.warehouse,
                    amount=suggestion.product.purchase_price * suggestion.suggest_qty,
                    purchaser="系统生成"
                )
                # 创建采购单明细
                PurchaseOrderItem.objects.create(
                    order=order,
                    product=suggestion.product,
                    quantity=suggestion.suggest_qty,
                    price=suggestion.product.purchase_price
                )

    # 其他动作的处理
    # ...

    return Response(
        {
            "ok": True,
            "action": action,
            "source": source,
            "idsCount": len(ids) if isinstance(ids, list) else 0,
            "payload": payload,
        }
    )


# ========= 往来 / 账号相关 demo 接口 =========


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_accounts(request):
    """
    账号管理占位接口：
    - URL: /api/demo/account_accounts/
    - 仅做分页 & 简单映射，方便前端展示。
    """
    qp = request.query_params
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    qs = Account.objects.all().order_by("-created_at")
    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size

    items = []
    for obj in qs[start:end]:
        items.append(
            {
                "accountType": obj.account_type,
                "invoicer": obj.invoicer,
                "invoiceType": obj.invoice_type,
                "cardType": obj.card_type,
                "statsStatus": obj.stats_status,
                "createdAt": obj.created_at.isoformat(),
            }
        )

    return Response(
        {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_pay_approvals_counts(request):
    """
    付款审批 Tab 统计：
    - URL: /api/demo/account_pay_approvals/counts/
    """
    qs = PayApproval.objects.all()
    return Response(
        {
            "all": qs.count(),
            "to_pay": qs.filter(status="to_pay").count(),
            "paid": qs.filter(status="paid").count(),
            "cancel": qs.filter(status="cancel").count(),
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_pay_approvals_list(request):
    """
    付款审批列表：
    - URL: /api/demo/account_pay_approvals/
    - 支持 status=all|to_pay|paid|cancel，分页参数 page/pageSize
    """
    qp = request.query_params
    status = (qp.get("status") or "all").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    qs = PayApproval.objects.all().order_by("-created_at")
    if status != "all":
        qs = qs.filter(status=status)

    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size

    items = []
    for obj in qs[start:end]:
        items.append(
            {
                "applyNo": obj.apply_no,
                "amount": float(obj.amount),
                "purpose": obj.purpose,
                "approvalStatus": obj.approval_status,
                "status": obj.status,
                "relatedBiz": obj.related_biz,
                "payMethod": obj.pay_method,
                "receiveAccount": obj.receive_account,
                "createdAt": obj.created_at.isoformat(),
            }
        )

    return Response(
        {
            "status": status,
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_receipts_counts(request):
    """
    收款登记 Tab 统计：
    - URL: /api/demo/account_receipts/counts/
    """
    qs = Receipt.objects.all()
    return Response(
        {
            "all": qs.count(),
            "to_receive": qs.filter(status="to_receive").count(),
            "received": qs.filter(status="received").count(),
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_receipts_list(request):
    """
    收款登记列表：
    - URL: /api/demo/account_receipts/
    - 支持 status=all|to_receive|received，分页参数 page/pageSize
    """
    qp = request.query_params
    status = (qp.get("status") or "all").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    qs = Receipt.objects.all().order_by("-created_at")
    if status != "all":
        qs = qs.filter(status=status)

    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size

    items = []
    for obj in qs[start:end]:
        items.append(
            {
                "receiptNo": obj.receipt_no,
                "amount": float(obj.amount),
                "receiptType": obj.receipt_type,
                "relatedBiz": obj.related_biz,
                "sourceType": obj.source_type,
                "status": obj.status,
                "createdAt": obj.created_at.isoformat(),
            }
        )

    return Response(
        {
            "status": status,
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_statement_counts(request):
    """
    收支明细 Tab 统计：
    - URL: /api/demo/account_statement/counts/
    """
    qs = AccountStatement.objects.all()
    return Response(
        {
            "all": qs.count(),
            "income": qs.filter(type="income").count(),
            "expense": qs.filter(type="expense").count(),
        }
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def demo_account_statement_list(request):
    """
    收支明细列表：
    - URL: /api/demo/account_statement/
    - 支持 type=all|income|expense，分页参数 page/pageSize
    """
    qp = request.query_params
    type_ = (qp.get("type") or "all").strip()
    page = max(1, _coerce_int(qp.get("page"), 1))
    page_size = max(1, min(200, _coerce_int(qp.get("pageSize"), 20)))

    qs = AccountStatement.objects.all().order_by("-created_at")
    if type_ != "all":
        qs = qs.filter(type=type_)

    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size

    items = []
    for obj in qs[start:end]:
        items.append(
            {
                "bizNo": obj.biz_no,
                "bizCategory": obj.biz_category,
                "type": obj.type,
                "accountName": obj.account_name,
                "amount": float(obj.amount),
                "createdAt": obj.created_at.isoformat(),
            }
        )

    return Response(
        {
            "type": type_,
            "page": page,
            "pageSize": page_size,
            "total": total,
            "items": items,
        }
    )
