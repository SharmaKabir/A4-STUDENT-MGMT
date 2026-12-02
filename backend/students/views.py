from django.db.models import Count, Q, Value
from django.db.models.functions import Concat
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from departments.models import Department

from .models import Student
from .serializers import StudentSerializer


class StudentViewSet(viewsets.ModelViewSet):
    serializer_class = StudentSerializer

    def get_queryset(self):
        queryset = Student.objects.select_related("department").annotate(
            full_name=Concat("first_name", Value(" "), "last_name")
        )
        params = self.request.query_params

        search = params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(full_name__icontains=search)
                | Q(roll_number__icontains=search)
            )

        department = params.get("department", "").strip()
        if department.isdigit():
            queryset = queryset.filter(department_id=int(department))

        student_status = (params.get("status") or params.get("student_status") or "").strip()
        if student_status:
            queryset = queryset.filter(student_status__iexact=student_status)

        return queryset


@api_view(["GET"])
def dashboard_summary(request):
    students = Student.objects
    departments = Department.objects.annotate(student_count=Count("students"))
    return Response(
        {
            "total_departments": Department.objects.count(),
            "total_students": students.count(),
            "active_students": students.filter(student_status="Active").count(),
            "inactive_students": students.filter(student_status="Inactive").count(),
            "graduated_students": students.filter(student_status="Graduated").count(),
            "department_wise_counts": [
                {
                    "id": d.id,
                    "department_name": d.department_name,
                    "department_code": d.department_code,
                    "is_active": d.is_active,
                    "student_count": d.student_count,
                }
                for d in departments
            ],
        }
    )
