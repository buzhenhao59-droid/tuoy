"""统一 API 响应格式：{ code, data, message }"""


def success(data=None, message='成功'):
    return {'code': 200, 'data': data, 'message': message}


def error(message='错误', code=400):
    return {'code': code, 'data': None, 'message': message}
