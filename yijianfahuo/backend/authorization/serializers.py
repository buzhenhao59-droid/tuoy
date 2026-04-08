from rest_framework import serializers

from .models import (
    AppNotification,
    AuthorizationToken,
    BrazilInvoice,
    OtherAuthorization,
    Platform,
    SourcingAccount,
    Store,
    StoreGroup,
)


class StoreGroupSerializer(serializers.ModelSerializer):
    store_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = StoreGroup
        fields = ["id", "name", "description", "sort_order", "created_at", "store_count"]


class PlatformSerializer(serializers.ModelSerializer):
    authorized_count = serializers.IntegerField(read_only=True, required=False)
    total_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = Platform
        fields = [
            "id",
            "code",
            "name",
            "logo_url",
            "sort_order",
            "is_active",
            "authorized_count",
            "total_count",
        ]


class GlobalStoreBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Store
        fields = ["id", "name", "site"]


class StoreSerializer(serializers.ModelSerializer):
    platform_name = serializers.CharField(source="platform.name", read_only=True)
    platform_code = serializers.CharField(source="platform.code", read_only=True)
    group_name = serializers.CharField(source="group.name", read_only=True, allow_null=True)
    global_store_name = serializers.SerializerMethodField()

    class Meta:
        model = Store
        fields = [
            "id",
            "platform",
            "platform_name",
            "platform_code",
            "name",
            "external_id",
            "store_type",
            "global_store",
            "global_store_name",
            "site",
            "category_level",
            "group",
            "group_name",
            "alias",
            "authorization_time",
            "authorization_status",
            "needs_reauthorization",
            "sort_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_global_store_name(self, obj):
        if obj.global_store_id:
            return obj.global_store.name
        return None


class AuthorizationTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuthorizationToken
        fields = ["id", "store", "access_token", "refresh_token", "expires_at", "updated_at"]


class SourcingAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = SourcingAccount
        fields = "__all__"


class OtherAuthorizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = OtherAuthorization
        fields = "__all__"


class BrazilInvoiceSerializer(serializers.ModelSerializer):
    store_name = serializers.CharField(source="store.name", read_only=True)

    class Meta:
        model = BrazilInvoice
        fields = "__all__"


class AppNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppNotification
        fields = ["id", "message", "is_active", "updated_at"]
