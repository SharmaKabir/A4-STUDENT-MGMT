from django.urls import path

from . import views

urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("departments/", views.department_list, name="department_list"),
    path("departments/new/", views.department_form, name="department_add"),
    path("departments/<int:department_id>/", views.department_detail, name="department_detail"),
    path("departments/<int:department_id>/edit/", views.department_form, name="department_edit"),
    path("students/", views.student_list, name="student_list"),
    path("students/new/", views.student_form, name="student_add"),
    path("students/<int:student_id>/", views.student_detail, name="student_detail"),
    path("students/<int:student_id>/edit/", views.student_form, name="student_edit"),
]
