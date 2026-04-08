import django_filters
from django.db.models import Q

from .models import Store


class StoreFilter(django_filters.FilterSet):
    keyword = django_filters.CharFilter(method="filter_keyword")
    needs_reauth_only = django_filters.BooleanFilter(
        field_name="needs_reauthorization",
        lookup_expr="exact",
    )

    class Meta:
        model = Store
        fields = {
            "platform": ["exact"],
            "store_type": ["exact"],
            "site": ["exact", "icontains"],
            "group": ["exact"],
            "authorization_status": ["exact"],
        }

    def filter_keyword(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value)
            | Q(alias__icontains=value)
            | Q(external_id__icontains=value)
        )
