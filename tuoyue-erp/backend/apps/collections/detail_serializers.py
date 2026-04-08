from rest_framework import serializers

from .models import ScrapingTask


class ScrapingTaskDetailSerializer(serializers.ModelSerializer):
    taskId = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    collected = serializers.IntegerField(source='collected_count')
    pending = serializers.IntegerField(source='pending_count')
    updatedAt = serializers.DateTimeField(source='updated_at', format='%Y-%m-%d %H:%M')
    startedAt = serializers.DateTimeField(source='started_at', format='%Y-%m-%d %H:%M', allow_null=True)
    finishedAt = serializers.DateTimeField(source='finished_at', format='%Y-%m-%d %H:%M', allow_null=True)

    class Meta:
        model = ScrapingTask
        fields = [
            'taskId',
            'platform',
            'keyword',
            'status',
            'collected',
            'pending',
            'startedAt',
            'finishedAt',
            'updatedAt',
        ]

    def get_taskId(self, obj: ScrapingTask) -> str:
        return f'P-{obj.pk:05d}'

    def get_status(self, obj: ScrapingTask) -> str:
        return obj.get_status_display()
