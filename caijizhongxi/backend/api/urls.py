from django.urls import path

from .views import (
    health,
    me,
    demo_resource,
    purchase_suggestions_list,
    purchase_suggestions_counts,
    purchase_suggestions_action,
    purchase_orders_list,
    purchase_orders_counts,
    purchase_orders_action,
    purchase_change_orders_list,
    purchase_change_orders_counts,
    receipt_stock_in_query,
    receipt_records_list,
    receipt_exceptions_list,
    receipt_exceptions_counts,
    supply_suppliers_list,
    supply_suppliers_action,
    supply_buyers_list,
    supply_buyers_action,
    demo_account_accounts,
    demo_account_pay_approvals_counts,
    demo_account_pay_approvals_list,
    demo_account_receipts_counts,
    demo_account_receipts_list,
    demo_account_statement_counts,
    demo_account_statement_list,
)


urlpatterns = [
    path("health/", health, name="health"),
    path("me/", me, name="me"),
    path("demo/<str:resource>/", demo_resource, name="demo_resource"),
    # 采购建议
    path("purchase/suggestions/", purchase_suggestions_list, name="purchase_suggestions_list"),
    path(
        "purchase/suggestions/counts/",
        purchase_suggestions_counts,
        name="purchase_suggestions_counts",
    ),
    path(
        "purchase/suggestions/action/",
        purchase_suggestions_action,
        name="purchase_suggestions_action",
    ),
    # 采购单
    path("purchase/orders/", purchase_orders_list, name="purchase_orders_list"),
    path("purchase/orders/counts/", purchase_orders_counts, name="purchase_orders_counts"),
    path("purchase/orders/action/", purchase_orders_action, name="purchase_orders_action"),
    # 采购变更单
    path(
        "purchase/change-orders/",
        purchase_change_orders_list,
        name="purchase_change_orders_list",
    ),
    path(
        "purchase/change-orders/counts/",
        purchase_change_orders_counts,
        name="purchase_change_orders_counts",
    ),
    # 签收入库
    path("receipt/stock-in/query/", receipt_stock_in_query, name="receipt_stock_in_query"),
    # 签收记录
    path("receipt/records/", receipt_records_list, name="receipt_records_list"),
    # 收货异常
    path("receipt/exceptions/", receipt_exceptions_list, name="receipt_exceptions_list"),
    path(
        "receipt/exceptions/counts/",
        receipt_exceptions_counts,
        name="receipt_exceptions_counts",
    ),
    # 供货商管理
    path("supply/suppliers/", supply_suppliers_list, name="supply_suppliers_list"),
    path(
        "supply/suppliers/action/",
        supply_suppliers_action,
        name="supply_suppliers_action",
    ),
    # 采购方管理
    path("supply/buyers/", supply_buyers_list, name="supply_buyers_list"),
    path("supply/buyers/action/", supply_buyers_action, name="supply_buyers_action"),
    # 往来 / 账号相关 demo 接口
    path(
        "demo/account_accounts/",
        demo_account_accounts,
        name="demo_account_accounts",
    ),
    path(
        "demo/account_pay_approvals/counts/",
        demo_account_pay_approvals_counts,
        name="demo_account_pay_approvals_counts",
    ),
    path(
        "demo/account_pay_approvals/",
        demo_account_pay_approvals_list,
        name="demo_account_pay_approvals_list",
    ),
    path(
        "demo/account_receipts/counts/",
        demo_account_receipts_counts,
        name="demo_account_receipts_counts",
    ),
    path(
        "demo/account_receipts/",
        demo_account_receipts_list,
        name="demo_account_receipts_list",
    ),
    path(
        "demo/account_statement/counts/",
        demo_account_statement_counts,
        name="demo_account_statement_counts",
    ),
    path(
        "demo/account_statement/",
        demo_account_statement_list,
        name="demo_account_statement_list",
    ),
]

