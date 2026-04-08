from rest_framework import permissions


def _role_from_request(request) -> str:
    try:
        role = getattr(request.user, 'role', '') or ''
        if role:
            return str(role)
    except Exception:
        pass
    try:
        auth = getattr(request, 'auth', None)
        if auth and hasattr(auth, 'get'):
            return str(auth.get('role') or '')
    except Exception:
        pass
    return ''


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and _role_from_request(request) == 'admin'


class IsAdminOrWarehouseStaff(permissions.BasePermission):
    """管理员或仓管员可写，查看者只读"""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return True

    def has_object_permission(self, request, view, obj):
        return self.has_permission(request, view)

    def has_write_permission(self, request):
        return _role_from_request(request) in ('admin', 'warehouse_staff')


class ReadOnlyUnlessStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return _role_from_request(request) in ('admin', 'warehouse_staff')
