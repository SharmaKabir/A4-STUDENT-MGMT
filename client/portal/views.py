from django.shortcuts import render


def dashboard(request):
    return render(request, "dashboard.html", {"active_page": "dashboard"})


def department_list(request):
    return render(request, "department_list.html", {"active_page": "departments"})


def department_form(request, department_id=None):
    return render(
        request,
        "department_form.html",
        {"active_page": "departments", "department_id": department_id},
    )


def department_detail(request, department_id):
    return render(
        request,
        "department_detail.html",
        {"active_page": "departments", "department_id": department_id},
    )


def student_list(request):
    return render(request, "student_list.html", {"active_page": "students"})


def student_form(request, student_id=None):
    return render(
        request,
        "student_form.html",
        {"active_page": "students", "student_id": student_id},
    )


def student_detail(request, student_id):
    return render(
        request,
        "student_detail.html",
        {"active_page": "students", "student_id": student_id},
    )
