from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Department


def unique_check(field_label):
    # iexact makes "cse" and "CSE" count as duplicates on any database.
    return UniqueValidator(
        queryset=Department.objects.all(),
        lookup="iexact",
        message=f"A department with this {field_label} already exists.",
    )


class DepartmentSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = Department
        fields = [
            "id",
            "department_name",
            "department_code",
            "description",
            "hod_name",
            "email",
            "contact_number",
            "established_date",
            "is_active",
            "student_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]
        extra_kwargs = {
            "department_name": {"validators": [unique_check("name")]},
            "department_code": {"validators": [unique_check("code")]},
            "email": {"validators": [unique_check("email")]},
        }

    def get_student_count(self, department):
        # The list view pre-computes this; fall back to a query otherwise.
        count = getattr(department, "student_count", None)
        return count if count is not None else department.students.count()

    def validate_department_code(self, value):
        return value.strip().upper()
