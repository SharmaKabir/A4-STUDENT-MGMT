from datetime import date

from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from departments.models import Department

from .models import Student

MINIMUM_AGE = 16


def unique_check(field_label):
    return UniqueValidator(
        queryset=Student.objects.all(),
        lookup="iexact",
        message=f"A student with this {field_label} already exists.",
    )


class StudentSerializer(serializers.ModelSerializer):
    # Read-only department details so the client can show them directly.
    department_info = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            "id",
            "roll_number",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "date_of_birth",
            "gender",
            "address",
            "admission_date",
            "course_name",
            "percentage",
            "student_status",
            "department",
            "department_info",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]
        extra_kwargs = {
            "roll_number": {"validators": [unique_check("roll number")]},
            "email": {"validators": [unique_check("email")]},
            "percentage": {"min_value": 0, "max_value": 100},
        }

    def get_department_info(self, student):
        department = student.department
        return {
            "id": department.id,
            "department_name": department.department_name,
            "department_code": department.department_code,
            "is_active": department.is_active,
        }

    def validate_percentage(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError("Percentage must be between 0 and 100.")
        return value

    def validate_date_of_birth(self, value):
        today = date.today()
        age = today.year - value.year - ((today.month, today.day) < (value.month, value.day))
        if age < MINIMUM_AGE:
            raise serializers.ValidationError(
                f"Student must be at least {MINIMUM_AGE} years old."
            )
        return value

    def validate_department(self, department):
        # Only active departments can receive a new student or a transfer.
        # A student that stays in its current (now inactive) department can
        # still be edited, because the department is not changing.
        is_same_department = (
            self.instance is not None and self.instance.department_id == department.id
        )
        if not department.is_active and not is_same_department:
            raise serializers.ValidationError(
                "Selected department is inactive. Choose an active department."
            )
        return department
