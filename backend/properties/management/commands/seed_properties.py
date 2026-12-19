from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from backend.properties.models import Property


class Command(BaseCommand):
    help = 'Seed sample DreamHome properties'

    def handle(self, *args, **options):
        owner, _ = User.objects.get_or_create(username='dreamhome', defaults={'email': 'owner@dreamhome.in', 'first_name': 'DreamHome'})
        properties = [
            ('Palm Grove Residences', 'Hyderabad', 'Jubilee Hills, Hyderabad', 18500000, 'Apartment', 3, 3, 1850),
            ('Azure Sky Villa', 'Bengaluru', 'Whitefield, Bengaluru', 35000000, 'Villa', 4, 4, 3200),
            ('Riverfront Apartment', 'Vijayawada', 'Benz Circle, Vijayawada', 7200000, 'Apartment', 2, 2, 1240),
            ('Serene Valley House', 'Kurnool', 'Devanakonda, Kurnool', 9800000, 'House', 3, 2, 2100),
        ]
        for name, city, address, price, kind, beds, baths, area in properties:
            Property.objects.get_or_create(name=name, defaults={
                'owner': owner, 'description': f'A carefully curated {kind.lower()} offering comfortable living and excellent connectivity.',
                'price': price, 'city': city, 'address': address, 'property_type': kind,
                'listing_type': 'Buy', 'bedrooms': beds, 'bathrooms': baths, 'area': area,
                'amenities': 'Swimming pool, Gym, Parking, 24/7 security', 'featured': True,
            })
        self.stdout.write(self.style.SUCCESS('Sample properties seeded'))
