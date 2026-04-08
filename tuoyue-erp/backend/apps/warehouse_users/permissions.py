from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class IsAdminOrWarehouseStaff(permissions.BasePermission):
    """管理员或仓管员可写，查看者只读"""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return True

    def has_object_permission(self, request, view, obj):
        return self.has_permission(request, view)

    def has_write_permission(self, request):
        return request.user.role in ('admin', 'warehouse_staff')


class ReadOnlyUnlessStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.role in ('admin', 'warehouse_staff')
