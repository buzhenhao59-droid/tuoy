from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None

    request = context.get("request")
    request_id = getattr(request, "request_id", None) if request is not None else None

    data = response.data
    message = None
    details = data
    if isinstance(data, dict):
        message = data.get("detail") or data.get("message")

    response.data = {
        "ok": False,
        "error": {
            "code": "request_failed",
            "message": str(message) if message else "请求失败",
            "details": details,
        },
        "requestId": request_id,
    }
    return response

