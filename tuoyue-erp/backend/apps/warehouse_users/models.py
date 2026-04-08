from django.contrib.auth.models import AbstractUser
from django.db import models

ROLE_CHOICES = [
    ('admin', '管理员'),
    ('warehouse_staff', '仓管员'),
    ('viewer', '查看者'),
]


class User(AbstractUser):
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='viewer')
    phone = models.CharField(max_length=20, blank=True)

    class Meta:
        db_table = 'users'
        verbose_name = '用户'
        verbose_name_plural = '用户'

    @property
    def is_admin(self):
        return self.role == 'admin'

    @property
    def is_warehouse_staff(self):
        return self.role in ('admin', 'warehouse_staff')

    def can_edit(self):
        return self.role in ('admin', 'warehouse_staff')
