from rest_framework import serializers

from .models import ScrapingTask


class ScrapingTaskSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    collected = serializers.IntegerField(source='collected_count')
    pending = serializers.IntegerField(source='pending_count')
    updatedAt = serializers.DateTimeField(source='updated_at', format='%Y-%m-%d %H:%M')

    class Meta:
        model = ScrapingTask
        fields = ['id', 'platform', 'keyword', 'status', 'collected', 'pending', 'updatedAt']

    def get_id(self, obj: ScrapingTask) -> str:
        return f'P-{obj.pk:05d}'

    def get_status(self, obj: ScrapingTask) -> str:
        return obj.get_status_display()
