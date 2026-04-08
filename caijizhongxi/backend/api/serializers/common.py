from rest_framework import serializers


class ActionRequestSerializer(serializers.Serializer):
    action = serializers.CharField()
    ids = serializers.ListField(child=serializers.CharField(), required=False, allow_empty=True)
    payload = serializers.DictField(required=False)

