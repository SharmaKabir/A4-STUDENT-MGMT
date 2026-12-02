from django.db.models import Count, Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from students.serializers import StudentSerializer

from .models import Department
from .serializers import DepartmentSerializer


class DepartmentViewSet(viewsets.ModelViewSet):
    serializer_class = DepartmentSerializer

    def get_queryset(self):
        queryset = Department.objects.annotate(student_count=Count("students"))

        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(department_name__icontains=search)
                | Q(department_code__icontains=search)
            )

        is_active = self.request.query_params.get("is_active", "").strip().lower()
        if is_active in ("true", "1"):
            queryset = queryset.filter(is_active=True)
        elif is_active in ("false", "0"):
            queryset = queryset.filter(is_active=False)

        return queryset

    def destroy(self, request, *args, **kwargs):
        department = self.get_object()
        student_count = department.students.count()
        if student_count > 0:
            return Response(
                {
                    "detail": (
                        f"Cannot delete department '{department.department_name}' "
                        f"because it has {student_count} student(s). "
                        "Transfer or delete those students first."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        department.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["get"])
    def students(self, request, pk=None):
        department = self.get_object()
        students = department.students.select_related("department")
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)
