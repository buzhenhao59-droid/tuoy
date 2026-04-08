from django.contrib import admin

from .models import (
    AppNotification,
    AuthorizationToken,
    BrazilInvoice,
    OtherAuthorization,
    Platform,
    SourcingAccount,
    Store,
    StoreGroup,
)

admin.site.register(Platform)
admin.site.register(StoreGroup)
admin.site.register(Store)
admin.site.register(AuthorizationToken)
admin.site.register(SourcingAccount)
admin.site.register(OtherAuthorization)
admin.site.register(BrazilInvoice)
admin.site.register(AppNotification)
