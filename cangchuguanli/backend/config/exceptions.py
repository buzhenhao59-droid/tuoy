from rest_framework.views import exception_handler
from rest_framework.response import Response


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        msg = response.data
        if isinstance(msg, str):
            pass
        elif isinstance(msg, dict):
            msg = msg.get('detail') or msg
        elif isinstance(msg, list):
            msg = msg[0] if msg else str(response.data)
        return Response({
            'code': response.status_code,
            'data': None,
            'message': msg,
        }, status=response.status_code)
    return Response({
        'code': 500,
        'data': None,
        'message': str(exc),
    }, status=500)
