from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from django.contrib.auth import get_user_model
from config.response import success, error
from .serializers import UserSerializer, UserCreateSerializer
from .permissions import IsAdmin

User = get_user_model()


class UserListCreateView(ListCreateAPIView):
    queryset = User.objects.all().order_by('-date_joined')
    permission_classes = [IsAdmin]

    def get_serializer_class(self):
        return UserCreateSerializer if self.request.method == 'POST' else UserSerializer

    def list(self, request, *args, **kwargs):
        res = super().list(request, *args, **kwargs)
        return Response(success(res.data))

    def create(self, request, *args, **kwargs):
        ser = UserCreateSerializer(data=request.data)
        if not ser.is_valid():
            return Response(error(ser.errors), status=status.HTTP_400_BAD_REQUEST)
        user = ser.save()
        return Response(success(UserSerializer(user).data), status=status.HTTP_201_CREATED)


class UserDetailView(RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]

    def retrieve(self, request, *args, **kwargs):
        res = super().retrieve(request, *args, **kwargs)
        return Response(success(res.data))

    def update(self, request, *args, **kwargs):
        res = super().update(request, *args, **kwargs)
        return Response(success(res.data))

    def destroy(self, request, *args, **kwargs):
        super().destroy(request, *args, **kwargs)
        return Response(success())
