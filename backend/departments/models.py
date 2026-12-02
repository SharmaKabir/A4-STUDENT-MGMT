from django.db import models

from .validators import validate_not_future, validate_ten_digits


class Department(models.Model):
    department_name = models.CharField(max_length=100, unique=True)
    department_code = models.CharField(max_length=10, unique=True)
    description = models.TextField(blank=True)
    hod_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    contact_number = models.CharField(max_length=10, validators=[validate_ten_digits])
    established_date = models.DateField(validators=[validate_not_future])
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["department_name"]

    def save(self, *args, **kwargs):
        # Keep data clean even when saved outside the API (e.g. Django admin).
        self.department_name = self.department_name.strip()
        self.department_code = self.department_code.strip().upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.department_code} - {self.department_name}"
