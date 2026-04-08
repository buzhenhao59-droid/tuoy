from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('apps.core.urls')),
    path('api/dashboard/', include('apps.dashboard.urls')),
    path('api/collections/', include('apps.collections.urls')),
    path('api/orders/', include('apps.orders.urls')),
    path('api/starselect/', include('apps.starselect.urls')),
    path('api/warehouse_inventory/', include('apps.warehouse_inventory.urls')),
    path('api/warehouse_items/', include('apps.warehouse_items.urls')),
    path('api/warehouse_users/', include('apps.warehouse_users.user_management_urls')),
    path('api/warehouse_auth/', include('apps.warehouse_users.urls')),
    path('api/warehouse_warehouse/', include('apps.warehouse_warehouse.urls')),
]
