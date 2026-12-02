from datetime import date, timedelta

from rest_framework.test import APITestCase

from departments.models import Department
from students.models import Student


def department_payload(**overrides):
    data = {
        "department_name": "Computer Science",
        "department_code": "cs",
        "description": "",
        "hod_name": "Dr. Rao",
        "email": "cs@college.edu",
        "contact_number": "9876543210",
        "established_date": "2000-01-01",
        "is_active": True,
    }
    data.update(overrides)
    return data


def student_payload(department_id, **overrides):
    data = {
        "roll_number": "R001",
        "first_name": "Asha",
        "last_name": "Verma",
        "email": "asha@college.edu",
        "phone_number": "0123456789",
        "date_of_birth": "2005-05-05",
        "gender": "Female",
        "address": "12 Main Street",
        "admission_date": "2024-07-01",
        "course_name": "B.Tech",
        "percentage": "85.50",
        "student_status": "Active",
        "department": department_id,
    }
    data.update(overrides)
    return data


class DepartmentApiTests(APITestCase):
    def test_create_department_trims_and_uppercases_code(self):
        response = self.client.post(
            "/api/departments/",
            department_payload(department_name="  Computer Science  "),
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["department_code"], "CS")
        self.assertEqual(response.data["department_name"], "Computer Science")
        self.assertEqual(response.data["student_count"], 0)

    def test_duplicate_name_code_email_rejected(self):
        self.client.post("/api/departments/", department_payload(), format="json")
        response = self.client.post(
            "/api/departments/",
            department_payload(department_name="computer science", department_code="CS"),
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        for field in ("department_name", "department_code", "email"):
            self.assertIn(field, response.data)

    def test_invalid_email_phone_and_future_date(self):
        response = self.client.post(
            "/api/departments/",
            department_payload(
                email="not-an-email",
                contact_number="12345",
                established_date=str(date.today() + timedelta(days=1)),
            ),
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        for field in ("email", "contact_number", "established_date"):
            self.assertIn(field, response.data)

    def test_missing_required_fields(self):
        response = self.client.post("/api/departments/", {}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("department_name", response.data)
        self.assertNotIn("description", response.data)

    def test_put_patch_and_filters(self):
        created = self.client.post(
            "/api/departments/", department_payload(), format="json"
        ).data
        url = f"/api/departments/{created['id']}/"

        response = self.client.patch(url, {"hod_name": "Dr. Singh"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["hod_name"], "Dr. Singh")

        response = self.client.put(url, department_payload(hod_name="Dr. Iyer"), format="json")
        self.assertEqual(response.status_code, 200)

        response = self.client.put(url, {"hod_name": "x"}, format="json")
        self.assertEqual(response.status_code, 400)

        self.client.post(
            "/api/departments/",
            department_payload(
                department_name="Physics",
                department_code="PHY",
                email="phy@college.edu",
                is_active=False,
            ),
            format="json",
        )
        self.assertEqual(len(self.client.get("/api/departments/").data), 2)
        self.assertEqual(len(self.client.get("/api/departments/?is_active=true").data), 1)
        self.assertEqual(len(self.client.get("/api/departments/?is_active=false").data), 1)
        self.assertEqual(len(self.client.get("/api/departments/?search=phy").data), 1)
        self.assertEqual(len(self.client.get("/api/departments/?search=computer").data), 1)

    def test_not_found_and_method_not_allowed(self):
        self.assertEqual(self.client.get("/api/departments/999/").status_code, 404)
        self.assertEqual(self.client.put("/api/departments/", {}, format="json").status_code, 405)
        self.assertEqual(self.client.get("/api/unknown/").status_code, 404)


class StudentApiTests(APITestCase):
    def setUp(self):
        self.department = Department.objects.create(**department_payload())
        self.other_department = Department.objects.create(
            **department_payload(
                department_name="Mathematics",
                department_code="MATH",
                email="math@college.edu",
            )
        )
        self.inactive_department = Department.objects.create(
            **department_payload(
                department_name="History",
                department_code="HIS",
                email="his@college.edu",
                is_active=False,
            )
        )

    def create_student(self, **overrides):
        return self.client.post(
            "/api/students/",
            student_payload(self.department.id, **overrides),
            format="json",
        )

    def test_create_student(self):
        response = self.create_student()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["department_info"]["department_code"], "CS")
        self.assertEqual(Student.objects.count(), 1)

    def test_phone_keeps_leading_zero(self):
        response = self.create_student()
        self.assertEqual(response.data["phone_number"], "0123456789")

    def test_duplicate_roll_number_and_email(self):
        self.create_student()
        response = self.create_student()
        self.assertEqual(response.status_code, 400)
        self.assertIn("roll_number", response.data)
        self.assertIn("email", response.data)

    def test_invalid_email_phone_future_dates(self):
        tomorrow = str(date.today() + timedelta(days=1))
        response = self.create_student(
            email="bad", phone_number="12ab", admission_date=tomorrow, date_of_birth=tomorrow
        )
        self.assertEqual(response.status_code, 400)
        for field in ("email", "phone_number", "admission_date", "date_of_birth"):
            self.assertIn(field, response.data)

    def test_student_younger_than_16_rejected(self):
        today = date.today()
        too_young = today.replace(year=today.year - 15)
        self.assertEqual(self.create_student(date_of_birth=str(too_young)).status_code, 400)

    def test_student_exactly_16_accepted(self):
        today = date.today()
        sixteen = today.replace(year=today.year - 16)
        self.assertEqual(self.create_student(date_of_birth=str(sixteen)).status_code, 201)

    def test_percentage_range(self):
        self.assertEqual(self.create_student(percentage="-1").status_code, 400)
        self.assertEqual(self.create_student(percentage="100.01").status_code, 400)
        self.assertEqual(self.create_student(percentage="0").status_code, 201)
        self.assertEqual(
            self.create_student(
                roll_number="R002", email="b@college.edu", percentage="100"
            ).status_code,
            201,
        )

    def test_invalid_choices(self):
        response = self.create_student(gender="Robot", student_status="Retired")
        self.assertEqual(response.status_code, 400)
        self.assertIn("gender", response.data)
        self.assertIn("student_status", response.data)

    def test_inactive_department_rejected_on_create(self):
        response = self.create_student(department=self.inactive_department.id)
        self.assertEqual(response.status_code, 400)
        self.assertIn("department", response.data)

    def test_missing_department_rejected(self):
        response = self.create_student(department=9999)
        self.assertEqual(response.status_code, 400)
        self.assertIn("department", response.data)

    def test_transfer_and_inactive_transfer_rejected(self):
        student_id = self.create_student().data["id"]
        url = f"/api/students/{student_id}/"

        response = self.client.patch(url, {"department": self.other_department.id}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["department_info"]["department_code"], "MATH")

        response = self.client.patch(
            url, {"department": self.inactive_department.id}, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_student_in_deactivated_department_can_still_be_edited(self):
        student_id = self.create_student().data["id"]
        self.department.is_active = False
        self.department.save()
        response = self.client.patch(
            f"/api/students/{student_id}/", {"course_name": "M.Tech"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        response = self.client.put(
            f"/api/students/{student_id}/",
            student_payload(self.department.id, course_name="PhD"),
            format="json",
        )
        self.assertEqual(response.status_code, 200)

    def test_search_and_filters(self):
        self.create_student()
        self.create_student(
            roll_number="R002",
            first_name="Ravi",
            last_name="Kumar",
            email="ravi@college.edu",
            student_status="Graduated",
            department=self.other_department.id,
        )
        self.assertEqual(len(self.client.get("/api/students/?search=asha").data), 1)
        self.assertEqual(len(self.client.get("/api/students/?search=Ravi Kumar").data), 1)
        self.assertEqual(len(self.client.get("/api/students/?search=R002").data), 1)
        self.assertEqual(
            len(self.client.get(f"/api/students/?department={self.department.id}").data), 1
        )
        self.assertEqual(len(self.client.get("/api/students/?status=Graduated").data), 1)
        self.assertEqual(len(self.client.get("/api/students/?status=Active").data), 1)

    def test_delete_student_and_department_protection(self):
        student_id = self.create_student().data["id"]
        response = self.client.delete(f"/api/departments/{self.department.id}/")
        self.assertEqual(response.status_code, 400)
        self.assertIn("Cannot delete", response.data["detail"])
        self.assertTrue(Department.objects.filter(id=self.department.id).exists())

        self.assertEqual(self.client.delete(f"/api/students/{student_id}/").status_code, 204)
        self.assertEqual(self.client.delete(f"/api/departments/{self.department.id}/").status_code, 204)

    def test_department_students_endpoint(self):
        self.create_student()
        response = self.client.get(f"/api/departments/{self.department.id}/students/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_dashboard_summary_is_calculated_from_database(self):
        self.create_student()
        self.create_student(roll_number="R002", email="b@college.edu", student_status="Inactive")
        self.create_student(roll_number="R003", email="c@college.edu", student_status="Graduated")
        data = self.client.get("/api/dashboard/summary/").data
        self.assertEqual(data["total_departments"], 3)
        self.assertEqual(data["total_students"], 3)
        self.assertEqual(data["active_students"], 1)
        self.assertEqual(data["inactive_students"], 1)
        self.assertEqual(data["graduated_students"], 1)
        counts = {d["department_code"]: d["student_count"] for d in data["department_wise_counts"]}
        self.assertEqual(counts, {"CS": 3, "MATH": 0, "HIS": 0})
