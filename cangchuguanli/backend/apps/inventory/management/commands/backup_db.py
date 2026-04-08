"""
数据库与媒体文件定期备份。
用法：python manage.py backup_db
可选：python manage.py backup_db --keep 7 --zip
"""
import os
import shutil
import zipfile
from pathlib import Path
from datetime import datetime

from django.conf import settings
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = '备份 SQLite 数据库（及可选 media 目录）到 backup 目录，可配合系统定时任务每日执行'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dir',
            type=str,
            default=None,
            help='备份存放目录，默认：项目目录下的 backups/',
        )
        parser.add_argument(
            '--keep',
            type=int,
            default=30,
            help='保留最近 N 个备份，超出则删除最旧的（默认 30）',
        )
        parser.add_argument(
            '--no-media',
            action='store_true',
            help='不备份 media 目录（仅备份数据库）',
        )
        parser.add_argument(
            '--zip',
            action='store_true',
            help='打包为 zip 压缩（节省空间）',
        )

    def handle(self, *args, **options):
        base_dir = Path(settings.BASE_DIR)
        db_path = Path(settings.DATABASES['default']['NAME'])
        if not db_path.is_absolute():
            db_path = base_dir / db_path

        if not db_path.exists():
            self.stdout.write(self.style.ERROR(f'数据库文件不存在: {db_path}'))
            return

        backup_root = options['dir'] or str(base_dir / 'backups')
        backup_root = Path(backup_root)
        backup_root.mkdir(parents=True, exist_ok=True)

        stamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        if options['zip']:
            archive_name = f'backup_{stamp}.zip'
            archive_path = backup_root / archive_name
            self._backup_zip(db_path, backup_root, archive_path, options.get('no_media', False))
            self.stdout.write(self.style.SUCCESS(f'已备份到: {archive_path}'))
        else:
            dest_dir = backup_root / f'backup_{stamp}'
            dest_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(db_path, dest_dir / db_path.name)
            if not options.get('no_media') and hasattr(settings, 'MEDIA_ROOT') and settings.MEDIA_ROOT:
                media_src = Path(settings.MEDIA_ROOT)
                if media_src.exists():
                    media_dest = dest_dir / 'media'
                    shutil.copytree(media_src, media_dest, dirs_exist_ok=True)
            self.stdout.write(self.style.SUCCESS(f'已备份到: {dest_dir}'))

        self._prune_old(backup_root, options['keep'], is_zip=options['zip'])

    def _backup_zip(self, db_path, backup_root, archive_path, no_media):
        with zipfile.ZipFile(archive_path, 'w', zipfile.ZIP_DEFLATED) as zf:
            zf.write(db_path, db_path.name)
            if not no_media and hasattr(settings, 'MEDIA_ROOT') and settings.MEDIA_ROOT:
                media_root = Path(settings.MEDIA_ROOT)
                if media_root.exists():
                    for root, dirs, files in os.walk(media_root):
                        for f in files:
                            fp = Path(root) / f
                            arcname = 'media' / fp.relative_to(media_root)
                            zf.write(fp, arcname)

    def _prune_old(self, backup_root, keep, is_zip=False):
        if keep <= 0:
            return
        if is_zip:
            items = list(backup_root.glob('backup_*.zip'))
        else:
            items = [p for p in backup_root.iterdir() if p.is_dir() and p.name.startswith('backup_')]
        items.sort(key=lambda p: p.stat().st_mtime, reverse=True)
        for old in items[keep:]:
            if old.is_dir():
                shutil.rmtree(old, ignore_errors=True)
            else:
                old.unlink(missing_ok=True)
            self.stdout.write(f'已删除旧备份: {old.name}')
