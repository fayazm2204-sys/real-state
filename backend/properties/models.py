from django.contrib.auth.models import User
from django.db import models


class Property(models.Model):
    PROPERTY_TYPES = [('House', 'House'), ('Apartment', 'Apartment'), ('Villa', 'Villa'), ('Land', 'Land')]
    LISTING_TYPES = [('Buy', 'Buy'), ('Rent', 'Rent')]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='properties')
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=14, decimal_places=2)
    city = models.CharField(max_length=100)
    address = models.CharField(max_length=255)
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPES)
    listing_type = models.CharField(max_length=10, choices=LISTING_TYPES, default='Buy')
    bedrooms = models.PositiveIntegerField(default=0)
    bathrooms = models.PositiveIntegerField(default=0)
    area = models.PositiveIntegerField(help_text='Area in square feet')
    amenities = models.TextField(blank=True)
    featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name


class PropertyImage(models.Model):
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='properties/')
    caption = models.CharField(max_length=120, blank=True)


class Enquiry(models.Model):
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='enquiries')
    requester = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enquiries')
    message = models.TextField()
    status = models.CharField(max_length=20, default='New')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
