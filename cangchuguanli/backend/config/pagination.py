from rest_framework.pagination import PageNumberPagination


class StandardResultsSetPagination(PageNumberPagination):
    """支持前端传入 page_size 的分页"""
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100
