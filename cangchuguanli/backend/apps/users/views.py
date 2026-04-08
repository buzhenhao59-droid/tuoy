from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate
from config.response import success, error
from .serializers import LoginSerializer, UserProfileSerializer
from .permissions import IsAdmin


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = LoginSerializer(data=request.data)
        if not ser.is_valid():
            return Response(error(ser.errors), status=status.HTTP_400_BAD_REQUEST)
        user = authenticate(username=ser.validated_data['username'], password=ser.validated_data['password'])
        if not user:
            return Response(error('用户名或密码错误', 401), status=status.HTTP_401_UNAUTHORIZED)
        if not user.is_active:
            return Response(error('账号已禁用', 403), status=status.HTTP_403_FORBIDDEN)
        refresh = RefreshToken.for_user(user)
        profile = UserProfileSerializer(user).data
        return Response(success({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': profile,
        }))


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(success(UserProfileSerializer(request.user).data))


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh = request.data.get('refresh')
            if refresh:
                token = RefreshToken(refresh)
                token.blacklist()
        except Exception:
            pass
        return Response(success())
