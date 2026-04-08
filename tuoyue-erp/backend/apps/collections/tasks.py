import re
from dataclasses import dataclass
from urllib.parse import urlparse

from celery import shared_task

from .capture_models import CaptureTask


@dataclass
class ParsedCaptureLine:
    raw_url: str
    custom_title: str
    platform: str


class BaseScraper:
    platform = 'generic'

    def scrape(self, raw_url: str) -> dict:
        return {
            'status': 'success',
            'product_id': f'{self.platform.upper()}-{abs(hash(raw_url)) % 100000}',
        }


class Alibaba1688Scraper(BaseScraper):
    platform = '1688'


class AmazonScraper(BaseScraper):
    platform = 'Amazon'


SCRAPER_REGISTRY = {
    '1688': Alibaba1688Scraper,
    'Amazon': AmazonScraper,
}

URL_PATTERN = re.compile(r'https?://[^\s]+', re.IGNORECASE)
PRODUCT_ID_PATTERN = re.compile(r'^[A-Za-z0-9_-]{6,64}$')


def extract_platform_from_url(raw: str) -> str:
    if raw.startswith('http'):
        host = urlparse(raw).netloc.lower()
        mapping = {
            'detail.1688.com': '1688',
            'www.1688.com': '1688',
            'item.taobao.com': '淘宝',
            'detail.tmall.com': '天猫',
            'www.amazon.com': 'Amazon',
            'www.amazon.co.uk': 'Amazon',
            'mobile.yangkeduo.com': '拼多多',
            'www.pinduoduo.com': '拼多多',
        }
        for domain, platform in mapping.items():
            if domain in host:
                return platform
        return host or '未知平台'
    return '产品ID'


def parse_capture_line(line: str) -> ParsedCaptureLine | None:
    line = line.strip()
    if not line:
        return None

    custom_title = ''
    raw = line

    if '$$' in line:
        raw, custom_title = [part.strip() for part in line.split('$$', 1)]
    elif '||' in line:
        raw, custom_title = [part.strip() for part in line.split('||', 1)]

    if not raw:
        return None

    if not URL_PATTERN.match(raw) and not PRODUCT_ID_PATTERN.match(raw):
        return None

    return ParsedCaptureLine(
        raw_url=raw,
        custom_title=custom_title,
        platform=extract_platform_from_url(raw),
    )


def dispatch_capture_task(task: CaptureTask) -> CaptureTask:
    task.status = 'processing'
    task.progress = 30
    task.save(update_fields=['status', 'progress', 'updated_at'])

    scraper_cls = SCRAPER_REGISTRY.get(task.platform, BaseScraper)
    scraper = scraper_cls()
    result = scraper.scrape(task.raw_url)

    if result.get('status') == 'success':
        task.status = 'success'
        task.progress = 100
        task.product_id = result.get('product_id', '')
        task.error_message = ''
    else:
        task.status = 'failed'
        task.progress = 100
        task.error_message = result.get('error', '采集失败')

    task.save(update_fields=['status', 'progress', 'product_id', 'error_message', 'updated_at'])
    return task


@shared_task(name='collections.run_capture_task')
def run_capture_task(task_id: int) -> dict:
    task = CaptureTask.objects.get(pk=task_id)
    dispatch_capture_task(task)
    return {
        'id': task.id,
        'status': task.status,
        'progress': task.progress,
        'product_id': task.product_id,
    }
