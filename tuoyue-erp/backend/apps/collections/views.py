from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .detail_serializers import ScrapingTaskDetailSerializer
from .models import ScrapingTask
from .serializers import ScrapingTaskSerializer


STATUS_MAP = {
    '采集中': 'running',
    '待清洗': 'pending_clean',
    '已完成': 'completed',
}


@api_view(['GET'])
def collection_list(request):
    queryset = ScrapingTask.objects.all().order_by('-updated_at')

    platform = request.query_params.get('platform')
    status = request.query_params.get('status')
    keyword = request.query_params.get('keyword')

    if platform:
        queryset = queryset.filter(platform=platform)

    if status:
        queryset = queryset.filter(status=STATUS_MAP.get(status, status))

    if keyword:
        queryset = queryset.filter(keyword__icontains=keyword)

    summary_source = ScrapingTask.objects.aggregate(
        all=Count('id'),
        running=Count('id', filter=Q(status='running')),
        pending_clean=Count('id', filter=Q(status='pending_clean')),
        completed=Count('id', filter=Q(status='completed')),
    )

    return Response(
        {
            'summary': summary_source,
            'items': ScrapingTaskSerializer(queryset, many=True).data,
        }
    )


@api_view(['GET'])
def collection_detail(_request, pk: int):
    task = get_object_or_404(ScrapingTask, pk=pk)
    return Response(
        {
            'detail': ScrapingTaskDetailSerializer(task).data,
            'products': [
                {
                    'sourceProductId': f'SRC-{pk}-001',
                    'title': f'{task.keyword} candidate A',
                    'platform': task.platform,
                    'price': '￥79.00',
                    'status': '待清洗',
                },
                {
                    'sourceProductId': f'SRC-{pk}-002',
                    'title': f'{task.keyword} candidate B',
                    'platform': task.platform,
                    'price': '￥109.00',
                    'status': '已入池',
                },
            ],
            'logs': [
                f'{task.platform} 采集任务已创建',
                '关键词解析完成',
                '结果清洗队列已接收',
            ],
        }
    )
