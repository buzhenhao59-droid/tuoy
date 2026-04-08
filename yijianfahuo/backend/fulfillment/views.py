from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import FulfillmentTask
from .serializers import FulfillmentTaskSerializer


class FulfillmentTaskViewSet(viewsets.ModelViewSet):
    queryset = FulfillmentTask.objects.all()
    serializer_class = FulfillmentTaskSerializer
    filterset_fields = ["task_type", "status"]
    search_fields = ["title"]
    ordering_fields = ["id", "created_at", "updated_at"]

    @action(detail=False, methods=["post"])
    def create_publish(self, request):
        task = FulfillmentTask.objects.create(
            task_type=FulfillmentTask.TYPE_PUBLISH,
            title=str(request.data.get("title") or "一键铺货任务"),
            payload=request.data.get("payload") or {},
            status=FulfillmentTask.STATUS_PENDING,
        )
        return Response(FulfillmentTaskSerializer(task).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"])
    def create_ship(self, request):
        task = FulfillmentTask.objects.create(
            task_type=FulfillmentTask.TYPE_SHIP,
            title=str(request.data.get("title") or "一键发货任务"),
            payload=request.data.get("payload") or {},
            status=FulfillmentTask.STATUS_PENDING,
        )
        return Response(FulfillmentTaskSerializer(task).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def run(self, request, pk=None):
        task: FulfillmentTask = self.get_object()
        if task.status in (FulfillmentTask.STATUS_RUNNING, FulfillmentTask.STATUS_SUCCESS):
            return Response({"detail": "任务已执行或正在执行"}, status=400)
        task.status = FulfillmentTask.STATUS_RUNNING
        task.save(update_fields=["status", "updated_at"])
        task.status = FulfillmentTask.STATUS_SUCCESS
        task.result = {"ok": True, "message": "演示任务执行完成（后续可接入真实铺货/发货流程）"}
        task.save(update_fields=["status", "result", "updated_at"])
        return Response(FulfillmentTaskSerializer(task).data)

