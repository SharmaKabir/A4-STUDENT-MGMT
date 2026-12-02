from django.contrib import admin
from django.contrib.staticfiles.views import serve as serve_static
from django.urls import include, path, re_path
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.reverse import reverse


@api_view(["GET"])
def api_root(request):
    return Response(
        {
            "departments": reverse("department-list", request=request),
            "students": reverse("student-list", request=request),
            "dashboard_summary": reverse("dashboard-summary", request=request),
        }
    )


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", api_root, name="api-root"),
    path("api/", include("departments.urls")),
    path("api/", include("students.urls")),
    # Lets the browsable API / admin load their CSS even when DEBUG is False
    # (local development server only).
    re_path(r"^static/(?P<path>.*)$", serve_static, {"insecure": True}),
]

handler404 = "StudentManagementProject.exceptions.json_not_found"
handler500 = "StudentManagementProject.exceptions.json_server_error"
