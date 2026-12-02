# Demonstration Checklist

How to demonstrate every requirement. Start both servers first (see `README.md`):
backend `http://127.0.0.1:8000/`, client `http://127.0.0.1:8001/`.
Paths are relative to the `Student_Department_Management_System/` folder.

## 1. Project and application setup
- Show the two independent projects: `backend/` (`StudentManagementProject`) and `client/` (`StudentManagementClient`), each with its own `manage.py`, `settings.py`, `urls.py`, `requirements.txt` and README.
- Backend apps: `backend/departments/`, `backend/students/` (registered, with `rest_framework` and `corsheaders`, in `backend/StudentManagementProject/settings.py`).
- Client: `client/portal/` (views/urls only), `client/templates/`, `client/static/css`, `client/static/js`. It has no `models.py` and `DATABASES = {}` in `client/StudentManagementClient/settings.py`.

## 2. Models and constraints
- Open `backend/departments/models.py` (Department) and `backend/students/models.py` (Student).
- Explain: required fields, `unique=True` (name, code, email, roll number), `choices` (gender, status), `DecimalField` for percentage, `CheckConstraint` 0-100, validators in `backend/departments/validators.py` (10-digit phone, no future date).
- Show validation rules in `backend/departments/serializers.py` and `backend/students/serializers.py` (minimum age 16, percentage range, active department).

## 3. ForeignKey relationship and protected deletion
- `backend/students/models.py`: `ForeignKey(Department, on_delete=models.PROTECT, related_name='students')`.
- Demo (UI): Departments page -> Delete a department that has students -> red toast "Cannot delete department ... has N student(s)".
- Demo (API/Postman): `DELETE /api/departments/{id}/` -> 400. Postman request: *6. Delete rules and cleanup -> FAIL - Delete department that has students*.

## 4. MySQL connection and migrations
- PyMySQL configuration: `backend/StudentManagementProject/settings.py` (`pymysql.install_as_MySQLdb()` and the `DATABASES` block reading `backend/.env`). PyMySQL is listed in `backend/requirements.txt`.
- Show the migration files: `backend/departments/migrations/0001_initial.py`, `backend/students/migrations/0001_initial.py`.
- Run: `python manage.py makemigrations` (No changes detected) and `python manage.py migrate`.
- In MySQL (terminal or Workbench): `USE student_management_db; SHOW TABLES; SHOW CREATE TABLE students_student;` - shows primary key, unique keys, the foreign key and the percentage CHECK constraint.

## 5. Serializers and validations
- Show `DepartmentSerializer` and `StudentSerializer`.
- Success: Postman *Create department (valid)* and *Register student (valid)* -> 201.
- Rejections with field-specific errors (Postman folders 2 and 4): duplicate name/code/email/roll number, invalid email, invalid phone, future dates, age under 16, percentage < 0 / > 100, inactive department.
- In the UI, submit a duplicate department: the backend message appears beside the field.

## 6. CRUD APIs (including PUT and PATCH)
- Postman folders 1 and 3: create, list, retrieve, PUT (full update), PATCH (partial update), delete.
- Browser: http://127.0.0.1:8000/api/departments/ and http://127.0.0.1:8000/api/students/ show live JSON.

## 7. Postman testing
- Import `postman/Student_Department_Management_API.postman_collection.json`, run the collection (51 requests with tests).
- Show a success (200/201/204) and failure (400/404/405) response with its status code. See `postman/README.md`.

## 8. Client screens
| Screen | URL |
|---|---|
| Dashboard | http://127.0.0.1:8001/ |
| Department list | /departments/ |
| Add / edit department | /departments/new/ and /departments/{id}/edit/ |
| Student list | /students/ |
| Student registration | /students/new/ |
| Student profile / edit | /students/{id}/ and /students/{id}/edit/ |

Show the sidebar navigation (active page highlighted), forms, tables, badges, notifications.

## 9. API integration (Fetch API, no direct MySQL access)
- `client/static/js/app.js`: `apiRequest()` uses `fetch()` for GET, POST, PUT, PATCH, DELETE, checks `response.ok`, parses JSON safely, handles network errors.
- Browser DevTools -> Network tab: every page load/save shows requests from `127.0.0.1:8001` to `127.0.0.1:8000/api/...` (CORS configured in backend settings).
- Show the dropdown on the registration page is loaded from `GET /api/departments/?is_active=true` (`client/static/js/student-form.js`), and dashboard numbers from `GET /api/dashboard/summary/` (`client/static/js/dashboard.js`).
- Show the client has no database: no models, `DATABASES = {}`.
- Network failure: stop the backend and reload `/students/` -> clear error message instead of a crash.

## 10. Responsive CSS
- `client/static/css/style.css` (media queries at 900px and 640px).
- Browser DevTools -> device toolbar: desktop, tablet (~768px), phone (~390px). The sidebar becomes a menu button; tables scroll horizontally; forms become one column.

## 11. End-to-end workflow
1. Create a department (Departments -> + Add Department).
2. View it (View button) - details and its students.
3. Edit it (Edit button) - change the HOD, Save.
4. Search (name or code) and filter (Active / Inactive) departments.
5. Create a second active department (for the transfer).
6. Register a student (Students -> + Register Student).
7. View the student profile.
8. Edit the student (Edit button) and Save.
9. Transfer the student: profile page -> *Transfer to department* -> Transfer. Dashboard counts change.
10. Search students (name / roll number) and filter by department and status.
11. Try to delete a department that has students -> refused with a message.
12. Delete the student (Students list -> Delete), then delete the empty department.
13. Optional edge case: deactivate a department that has students -> the student's profile shows a warning, edits still work, and only active departments are offered for transfer.
