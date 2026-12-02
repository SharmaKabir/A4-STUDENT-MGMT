from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import StudentViewSet, dashboard_summary

router = SimpleRouter()
router.register("students", StudentViewSet, basename="student")

urlpatterns = [
    path("dashboard/summary/", dashboard_summary, name="dashboard-summary"),
] + router.urls
