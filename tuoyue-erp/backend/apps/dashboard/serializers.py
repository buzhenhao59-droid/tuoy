from rest_framework import serializers


class DashboardMetricSerializer(serializers.Serializer):
    label = serializers.CharField()
    value = serializers.CharField()
    hint = serializers.CharField()
