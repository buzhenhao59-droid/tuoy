from rest_framework import serializers

from .models import ResourceAsset


class ResourceAssetSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = ResourceAsset
        fields = [
            "id",
            "kind",
            "platform_code",
            "shop_id",
            "name",
            "url",
            "size",
            "content_type",
            "uploader",
            "created_at",
        ]

    def get_url(self, obj: ResourceAsset):
        request = self.context.get("request")
        if not obj.file:
            return ""
        url = obj.file.url
        if request:
            return request.build_absolute_uri(url)
        return url
