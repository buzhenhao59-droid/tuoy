from django.urls import path

from .capture_views import capture_platforms, capture_progress, capture_submit
from .views import collection_detail, collection_list

urlpatterns = [
    path('tasks/', collection_list, name='collection-list'),
    path('tasks/<int:pk>/', collection_detail, name='collection-detail'),
    path('capture/platforms/', capture_platforms, name='capture-platforms'),
    path('capture/submit/', capture_submit, name='capture-submit'),
    path('capture/progress/', capture_progress, name='capture-progress'),
]
