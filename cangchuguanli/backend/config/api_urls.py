from django.urls import path, include

urlpatterns = [
    path('auth/', include('apps.users.urls')),
    path('users/', include('apps.users.user_management_urls')),
    path('items/', include('apps.items.urls')),
    path('warehouse/', include('apps.warehouse.urls')),
    path('inventory/', include('apps.inventory.urls')),
]
