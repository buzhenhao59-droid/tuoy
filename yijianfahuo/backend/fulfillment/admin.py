from django.contrib import admin

from .models import FulfillmentTask


@admin.register(FulfillmentTask)
class FulfillmentTaskAdmin(admin.ModelAdmin):
    list_display = ("id", "task_type", "status", "title", "created_at", "updated_at")
    list_filter = ("task_type", "status")
    search_fields = ("title",)

