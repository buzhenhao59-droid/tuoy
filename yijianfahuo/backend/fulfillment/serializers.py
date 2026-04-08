from rest_framework import serializers

from .models import FulfillmentTask


class FulfillmentTaskSerializer(serializers.ModelSerializer):
    task_type_label = serializers.CharField(source="get_task_type_display", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = FulfillmentTask
        fields = [
            "id",
            "task_type",
            "task_type_label",
            "title",
            "payload",
            "status",
            "status_label",
            "result",
            "error_message",
            "created_at",
            "updated_at",
        ]

