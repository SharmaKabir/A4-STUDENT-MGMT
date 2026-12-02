from django.db import models

from departments.models import Department
from departments.validators import validate_not_future, validate_ten_digits


class Student(models.Model):
    GENDER_CHOICES = [("Male", "Male"), ("Female", "Female"), ("Other", "Other")]
    STATUS_CHOICES = [
        ("Active", "Active"),
        ("Inactive", "Inactive"),
        ("Graduated", "Graduated"),
    ]

    roll_number = models.CharField(max_length=20, unique=True)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=10, validators=[validate_ten_digits])
    date_of_birth = models.DateField(validators=[validate_not_future])
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    address = models.TextField()
    admission_date = models.DateField(validators=[validate_not_future])
    course_name = models.CharField(max_length=100)
    percentage = models.DecimalField(max_digits=5, decimal_places=2)
    student_status = models.CharField(
        max_length=10, choices=STATUS_CHOICES, default="Active"
    )
    department = models.ForeignKey(
        Department, on_delete=models.PROTECT, related_name="students"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["roll_number"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(percentage__gte=0) & models.Q(percentage__lte=100),
                name="student_percentage_between_0_and_100",
            ),
        ]

    def __str__(self):
        return f"{self.roll_number} - {self.first_name} {self.last_name}"
