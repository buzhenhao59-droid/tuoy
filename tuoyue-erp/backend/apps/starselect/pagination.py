from rest_framework.pagination import PageNumberPagination


class StarSelectPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 200

    def get_page_size(self, request):
        size = request.query_params.get("limit")
        if size:
            try:
                v = int(size)
                if v > 0:
                    return min(v, self.max_page_size)
            except Exception:
                pass
        return super().get_page_size(request)

