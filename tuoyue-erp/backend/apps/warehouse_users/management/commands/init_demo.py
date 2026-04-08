"""创建演示用管理员账号（若不存在）：python manage.py init_demo"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = '创建/重置演示管理员 admin / 123456'

    def handle(self, *args, **options):
        user, created = User.objects.get_or_create(username='admin', defaults={
            'email': 'admin@example.com',
            'role': 'admin',
            'is_staff': True,
            'is_superuser': True,
            'is_active': True,
        })
        user.set_password('123456')
        user.role = 'admin'
        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.save()
        if created:
            self.stdout.write(self.style.SUCCESS('已创建管理员: admin / 123456'))
        else:
            self.stdout.write(self.style.SUCCESS('已重置管理员密码: admin / 123456'))
