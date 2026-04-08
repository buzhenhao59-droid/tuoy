from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from .models import ResourceAsset
from .serializers import ResourceAssetSerializer


def infer_kind(file_obj) -> str:
    content_type = getattr(file_obj, "content_type", "") or ""
    if content_type.startswith("image/"):
        return ResourceAsset.KIND_IMAGE
    if content_type.startswith("video/"):
        return ResourceAsset.KIND_VIDEO
    if content_type in (
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-powerpoint",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ):
        return ResourceAsset.KIND_TEMPLATE
    return ResourceAsset.KIND_FILE


class ResourceAssetViewSet(viewsets.ModelViewSet):
    queryset = ResourceAsset.objects.all()
    serializer_class = ResourceAssetSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    filterset_fields = ["kind", "platform_code", "shop_id"]
    search_fields = ["name"]
    ordering_fields = ["id", "created_at", "size"]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx

    def perform_destroy(self, instance):
        file_field = instance.file
        instance.delete()
        try:
            if file_field:
                file_field.delete(save=False)
        except Exception:
            pass

    @action(detail=False, methods=["post"], url_path="upload")
    def upload(self, request):
        file_obj = request.FILES.get("file")
        if not file_obj:
            return Response({"message": "缺少文件 file"}, status=400)

        kind = str(request.data.get("kind") or "").strip()
        if kind not in {k for k, _ in ResourceAsset.KIND_CHOICES}:
            kind = infer_kind(file_obj)

        name = str(request.data.get("name") or file_obj.name or "").strip()
        platform_code = str(request.data.get("platform_code") or request.data.get("platform") or "").strip()
        shop_id = str(request.data.get("shop_id") or request.data.get("shopId") or request.data.get("shop") or "").strip()
        content_type = getattr(file_obj, "content_type", "") or ""
        size = int(getattr(file_obj, "size", 0) or 0)
        uploader = ""
        try:
            uploader = str(getattr(request.user, "username", "") or getattr(request.user, "id", "") or "")
        except Exception:
            uploader = ""

        asset = ResourceAsset.objects.create(
            kind=kind,
            platform_code=platform_code,
            shop_id=shop_id,
            name=name,
            file=file_obj,
            size=size,
            content_type=content_type,
            uploader=uploader,
        )
        data = ResourceAssetSerializer(asset, context=self.get_serializer_context()).data
        return Response(data, status=status.HTTP_201_CREATED)
