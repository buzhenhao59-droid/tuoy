from django.contrib import admin

from .capture_models import CaptureTask
from .models import GlobalProduct, ScrapingTask

admin.site.register(GlobalProduct)
admin.site.register(ScrapingTask)
admin.site.register(CaptureTask)
