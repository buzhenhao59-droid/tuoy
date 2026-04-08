from rest_framework import serializers

from .capture_models import CaptureTask


class CaptureSubmitItemSerializer(serializers.Serializer):
    line = serializers.CharField()
    platform = serializers.CharField()


class CaptureSubmitSerializer(serializers.Serializer):
    items = CaptureSubmitItemSerializer(many=True)
    mode = serializers.ChoiceField(choices=['claim', 'publish'])
    target_platform = serializers.CharField()
    auto_claim = serializers.BooleanField(default=False)
    respect_protocol = serializers.BooleanField(default=True)


class CaptureTaskSerializer(serializers.ModelSerializer):
    status_label = serializers.SerializerMethodField()

    class Meta:
        model = CaptureTask
        fields = [
            'id',
            'raw_url',
            'custom_title',
            'platform',
            'mode',
            'status',
            'status_label',
            'product_id',
            'progress',
            'error_message',
            'created_at',
        ]

    def get_status_label(self, obj: CaptureTask) -> str:
        return obj.get_status_display()
