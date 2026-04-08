from rest_framework_simplejwt.authentication import JWTStatelessUserAuthentication


class JWTOrQueryParamAuthentication(JWTStatelessUserAuthentication):
    def authenticate(self, request):
        header = self.get_header(request)
        if header is None:
            token = request.query_params.get('token') or request.query_params.get('access_token')
            if not token:
                return None
            validated = self.get_validated_token(token)
            return self.get_user(validated), validated
        return super().authenticate(request)

