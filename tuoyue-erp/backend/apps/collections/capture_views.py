from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .capture_models import CaptureTask
from .capture_serializers import CaptureSubmitSerializer, CaptureTaskSerializer
from .tasks import parse_capture_line, run_capture_task

PLATFORM_GROUPS = [
    {'key': 'all', 'label': '全部'},
    {'key': 'general', 'label': '百货/综合类'},
    {'key': 'fashion', 'label': '男装/女装/内衣'},
    {'key': 'bags', 'label': '箱包'},
    {'key': 'shoes', 'label': '鞋靴'},
    {'key': 'home', 'label': '床上用品'},
    {'key': 'regional', 'label': '地区货盘'},
]

PLATFORMS = [
    {'code': '1688', 'name': '1688', 'group': 'general', 'category': '综合类', 'iconText': '1688', 'authorized': True, 'status': 'online'},
    {'code': '淘宝', 'name': '淘宝', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '淘', 'authorized': True, 'status': 'online'},
    {'code': '天猫', 'name': '天猫', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '猫', 'authorized': False, 'status': 'unauthorized'},
    {'code': '义乌购', 'name': '义乌购', 'group': 'general', 'category': '综合类', 'iconText': '义', 'authorized': True, 'status': 'online'},
    {'code': '浙宝网', 'name': '浙宝网', 'group': 'regional', 'category': '地区货盘', 'iconText': '浙', 'authorized': False, 'status': 'unauthorized'},
    {'code': 'Vvic', 'name': 'Vvic', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': 'V', 'authorized': True, 'status': 'online'},
    {'code': '货捕头', 'name': '货捕头', 'group': 'bags', 'category': '箱包', 'iconText': '货', 'authorized': True, 'status': 'online'},
    {'code': '四季青', 'name': '四季青', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '四', 'authorized': True, 'status': 'online'},
    {'code': '唯品会', 'name': '唯品会', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '唯', 'authorized': False, 'status': 'maintenance'},
    {'code': '拍酷网', 'name': '拍酷网', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '拍', 'authorized': True, 'status': 'online'},
    {'code': '购途', 'name': '购途', 'group': 'shoes', 'category': '鞋靴', 'iconText': '购', 'authorized': True, 'status': 'online'},
    {'code': '搜鞋网', 'name': '搜鞋网', 'group': 'shoes', 'category': '鞋靴', 'iconText': '鞋', 'authorized': True, 'status': 'online'},
    {'code': '衣联网', 'name': '衣联网', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '衣', 'authorized': True, 'status': 'online'},
    {'code': '未授权', 'name': '未授权', 'group': 'general', 'category': '综合类', 'iconText': '未', 'authorized': False, 'status': 'unauthorized'},
    {'code': '幸福街', 'name': '幸福街', 'group': 'bags', 'category': '箱包', 'iconText': '幸', 'authorized': True, 'status': 'online'},
    {'code': '生意网', 'name': '生意网', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '生', 'authorized': True, 'status': 'online'},
    {'code': '折800', 'name': '折800', 'group': 'general', 'category': '综合类', 'iconText': '折', 'authorized': True, 'status': 'online'},
    {'code': '二童网', 'name': '二童网', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '童', 'authorized': True, 'status': 'online'},
    {'code': '51网', 'name': '51网', 'group': 'general', 'category': '综合类', 'iconText': '51', 'authorized': True, 'status': 'online'},
    {'code': '找家纺', 'name': '找家纺', 'group': 'home', 'category': '床上用品', 'iconText': '纺', 'authorized': True, 'status': 'online'},
    {'code': '纺织宝', 'name': '纺织宝', 'group': 'home', 'category': '床上用品', 'iconText': '宝', 'authorized': True, 'status': 'online'},
    {'code': '91家纺', 'name': '91家纺', 'group': 'home', 'category': '床上用品', 'iconText': '91', 'authorized': True, 'status': 'online'},
    {'code': '591', 'name': '591', 'group': 'home', 'category': '床上用品', 'iconText': '591', 'authorized': True, 'status': 'online'},
    {'code': '必要', 'name': '必要', 'group': 'general', 'category': '综合类', 'iconText': '必', 'authorized': True, 'status': 'online'},
    {'code': '开山网', 'name': '开山网', 'group': 'shoes', 'category': '鞋靴', 'iconText': '开', 'authorized': True, 'status': 'online'},
    {'code': '17青创', 'name': '17青创', 'group': 'fashion', 'category': '男装/女装/内衣', 'iconText': '17', 'authorized': True, 'status': 'online'},
    {'code': '拼多多', 'name': '拼多多', 'group': 'general', 'category': '综合类', 'iconText': '拼', 'authorized': True, 'status': 'online'},
    {'code': 'Amazon', 'name': 'Amazon', 'group': 'general', 'category': '综合类', 'iconText': 'A', 'authorized': True, 'status': 'online'},
]

SORT_LABELS = {
    'default': '综合排序',
    'sales': '销量优先',
    'new': '新品优先',
}

STORE_SCOPE_LABELS = {
    'all': '全部商品',
    'new': '上新商品',
    'hot': '热卖商品',
}


def create_capture_task(*, raw_value: str, custom_title: str, platform: str, mode: str) -> CaptureTask:
    task = CaptureTask.objects.create(
        user_id=1,
        raw_url=raw_value,
        custom_title=custom_title,
        platform=platform,
        mode=mode,
        status='pending',
        progress=0,
    )
    run_capture_task.delay(task.id)
    return task


@api_view(['GET'])
def capture_platforms(_request):
    return Response(
        {
            'groups': PLATFORM_GROUPS,
            'platforms': PLATFORMS,
        }
    )


@api_view(['POST'])
def capture_submit(request):
    serializer = CaptureSubmitSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    payload = serializer.validated_data

    target_platform = payload['target_platform']
    auto_claim = payload['auto_claim']

    target_meta = next((item for item in PLATFORMS if item['code'] == target_platform), None)
    if auto_claim and target_meta and not target_meta['authorized']:
        return Response(
            {'message': '当前目标平台未授权，请先完成店铺授权。', 'code': 'UNAUTHORIZED_SHOP'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    created_tasks = []
    invalid_lines = []
    capture_type = request.data.get('capture_type', 'link')

    if capture_type == 'keyword':
        keywords = request.data.get('keywords', [])
        keyword_platform = request.data.get('keyword_platform') or target_platform
        sort_type = request.data.get('sort_type', 'default')
        limit = int(request.data.get('keyword_limit', 50) or 50)

        for keyword in keywords:
            word = str(keyword).strip()
            if not word:
                continue
            custom_title = f'关键词采集｜{word}｜{SORT_LABELS.get(sort_type, sort_type)}｜{limit}条'
            created_tasks.append(
                create_capture_task(
                    raw_value=f'keyword://{keyword_platform}/{word}',
                    custom_title=custom_title,
                    platform=keyword_platform,
                    mode=payload['mode'],
                )
            )

    elif capture_type == 'store':
        stores = request.data.get('stores', [])
        scope = request.data.get('store_scope', 'all')
        limit = int(request.data.get('store_limit', 200) or 200)

        for store in stores:
            raw_store = str(store).strip()
            if not raw_store:
                continue
            custom_title = f'整店采集｜{STORE_SCOPE_LABELS.get(scope, scope)}｜上限{limit}件'
            created_tasks.append(
                create_capture_task(
                    raw_value=raw_store,
                    custom_title=custom_title,
                    platform=target_platform,
                    mode=payload['mode'],
                )
            )

    elif capture_type == 'import':
        for item in payload['items']:
            line = item['line']
            normalized = line.replace('\t', ',')
            raw, custom_title = (normalized.split(',', 1) + [''])[:2]
            raw = raw.strip()
            custom_title = custom_title.strip()
            parsed = parse_capture_line(raw)
            if not parsed:
                invalid_lines.append(line)
                continue

            created_tasks.append(
                create_capture_task(
                    raw_value=parsed.raw_url,
                    custom_title=custom_title or parsed.custom_title,
                    platform=parsed.platform,
                    mode=payload['mode'],
                )
            )

    else:
        for item in payload['items']:
            parsed = parse_capture_line(item['line'])
            if not parsed:
                invalid_lines.append(item['line'])
                continue

            created_tasks.append(
                create_capture_task(
                    raw_value=parsed.raw_url,
                    custom_title=parsed.custom_title,
                    platform=parsed.platform,
                    mode=payload['mode'],
                )
            )

    return Response(
        {
            'message': '采集任务已提交',
            'created_count': len(created_tasks),
            'invalid_lines': invalid_lines,
            'tasks': CaptureTaskSerializer(created_tasks, many=True).data,
        }
    )


@api_view(['GET'])
def capture_progress(request):
    queryset = CaptureTask.objects.all().order_by('-created_at')

    status_value = request.query_params.get('status')
    platform = request.query_params.get('platform')
    mode = request.query_params.get('mode')
    limit = request.query_params.get('limit')

    if status_value:
        queryset = queryset.filter(status=status_value)
    if platform:
        queryset = queryset.filter(platform=platform)
    if mode:
        queryset = queryset.filter(mode=mode)

    tasks = list(queryset[: int(limit) if limit and limit.isdigit() else 20])

    active_count = 0
    for task in tasks:
        if task.status == 'pending':
            task.status = 'processing'
            task.progress = min(task.progress + 35, 90)
            task.save(update_fields=['status', 'progress', 'updated_at'])
        elif task.status == 'processing':
            task.progress = min(task.progress + 20, 100)
            if task.progress >= 100:
                task.status = 'success'
                if not task.product_id:
                    task.product_id = f'{task.platform.upper()}-{task.id:06d}'
                task.error_message = ''
            task.save(update_fields=['status', 'progress', 'product_id', 'error_message', 'updated_at'])

        if task.status in ['pending', 'processing']:
            active_count += 1

    return Response(
        {
            'summary': {
                'total': queryset.count(),
                'active': active_count,
                'success': queryset.filter(status='success').count(),
                'failed': queryset.filter(status='failed').count(),
            },
            'items': CaptureTaskSerializer(tasks, many=True).data,
        }
    )
