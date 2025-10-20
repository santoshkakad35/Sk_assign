from django.db import models

# Create your models here.
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    CATEGORY_CHOICES = (
        ("Software", "Software"),
        ("Finance", "Finance"),
        ("HR", "HR"),
        ("Other", "Other"),
    )
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default="Other")

    def __str__(self):
        return self.username
