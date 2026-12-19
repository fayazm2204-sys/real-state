from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Property, PropertyImage, Enquiry
from .serializers import PropertySerializer, EnquirySerializer, UserSerializer


class PropertyViewSet(viewsets.ModelViewSet):
    queryset = Property.objects.filter(is_active=True)
    serializer_class = PropertySerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params
        city = params.get('city')
        if city:
            qs = qs.filter(city__icontains=city)
        property_type = params.get('property_type')
        if property_type:
            qs = qs.filter(property_type=property_type)
        listing_type = params.get('listing_type')
        if listing_type:
            qs = qs.filter(listing_type=listing_type)
        bedrooms = params.get('bedrooms')
        if bedrooms:
            qs = qs.filter(bedrooms__gte=bedrooms)
        min_price = params.get('min_price')
        if min_price:
            qs = qs.filter(price__gte=min_price)
        max_price = params.get('max_price')
        if max_price:
            qs = qs.filter(price__lte=max_price)
        return qs

    @action(detail=True, methods=['post'])
    def images(self, request, pk=None):
        property_obj = self.get_object()
        if property_obj.owner != request.user and not request.user.is_staff:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        uploaded = PropertyImage.objects.create(property=property_obj, image=request.FILES['image'], caption=request.data.get('caption', ''))
        return Response({'id': uploaded.id, 'image': request.build_absolute_uri(uploaded.image.url)})


class EnquiryViewSet(viewsets.ModelViewSet):
    serializer_class = EnquirySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Enquiry.objects.all()
        return Enquiry.objects.filter(requester=self.request.user)

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        if not data.get('username') or not data.get('password'):
            return Response({'detail': 'Username and password are required.'}, status=400)
        if User.objects.filter(username=data['username']).exists():
            return Response({'detail': 'Username already exists.'}, status=400)
        user = User.objects.create_user(
            username=data['username'], password=data['password'],
            email=data.get('email', ''),
            first_name=data.get('first_name', ''), last_name=data.get('last_name', ''),
        )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': UserSerializer(user).data})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user = authenticate(username=request.data.get('username'), password=request.data.get('password'))
        if not user:
            return Response({'detail': 'Invalid credentials.'}, status=400)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': UserSerializer(user).data})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class AdminUsersView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(UserSerializer(User.objects.all(), many=True).data)
