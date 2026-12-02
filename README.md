# Student & Department Management System

A Django + Django REST Framework + MySQL application for managing departments and students,
with a **separate Django client** (HTML, CSS, vanilla JavaScript and the Fetch API) that
talks to the backend only through REST APIs.

> **Two independent Django projects. Run them in two separate terminals.**
>
> | Project | Folder | Address | Owns |
> |---|---|---|---|
> | `StudentManagementProject` (backend / API) | `backend/` | http://127.0.0.1:8000/ | models, MySQL, migrations, serializers, validation, REST API |
> | `StudentManagementClient` (client / UI) | `client/` | http://127.0.0.1:8001/ | pages, templates, CSS, JavaScript (no models, no database) |

---

## 1. Features

- Department management: create, list, view, edit (PUT), partial update (PATCH), delete, search by name/code, filter active/inactive, student count per department.
- Student management: register, list, view, edit (PUT), partial update (PATCH), delete, search by name/roll number, filter by department and status, department transfer, status updates (Active / Inactive / Graduated).
- Dashboard with live totals and department-wise student counts (all calculated from the database).
- Backend validation: required fields, unique name/code/email/roll number, valid email, exactly 10-digit phone numbers, no future dates, minimum age 16, percentage 0–100, valid gender/status, active-department rule, protected department deletion.
- Field-specific error messages shown beside the form fields in the client.
- Responsive, accessible UI (navy / blue / teal) with loading, empty, success and error states.

## 2. Technologies

| Layer | Technology |
|---|---|
| Backend | Python 3.10+, Django 6.0, Django REST Framework |
| Database | MySQL (database `student_management_db`) through **PyMySQL only** |
| CORS | django-cors-headers (allows `http://127.0.0.1:8001`) |
| Client | Separate Django project, HTML5, CSS3, vanilla JavaScript, **Fetch API** |
| Testing | Postman collection, Django tests, browser testing |

No SQLite, no mysqlclient, no jQuery, no React/Vue/Angular.

## 3. Architecture

```
Browser -> Django client (8001) -> JavaScript Fetch API -> Django REST Framework (8000)
        -> Serializers (validation) -> Django ORM -> MySQL
```

The client never imports backend models and never connects to MySQL. The backend is the
single source of truth. The API address used by the client is configurable
(`API_BASE_URL`, default `http://127.0.0.1:8000/api`).

## 4. Folder structure

```
Student_Department_Management_System/
├── backend/                      <- Project 1: StudentManagementProject
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example              <- copy to .env and add YOUR MySQL details
│   ├── StudentManagementProject/ <- settings, urls
│   ├── departments/              <- Department model, serializer, views, urls, migrations
│   └── students/                 <- Student model, serializer, views, urls, migrations, tests
├── client/                       <- Project 2: StudentManagementClient
│   ├── manage.py
│   ├── requirements.txt
│   ├── StudentManagementClient/  <- settings, urls
│   ├── portal/                   <- page views and urls
│   ├── templates/                <- HTML pages
│   └── static/{css,js}/          <- external CSS and JavaScript (Fetch API)
├── postman/                      <- Postman collection + instructions
├── screenshots/                  <- put your screenshots here (instructions inside)
├── README.md
├── DEMONSTRATION_CHECKLIST.md
└── SUBMISSION_CHECKLIST.md
```

## 5. Requirements before you start

1. **Python 3.10 or newer** (check with `python --version` or `python3 --version`).
2. **MySQL Server 8.0.11 or newer must be installed and running** on your computer
   (Django 6.0 does not support MySQL 5.7). The database is **not** supplied with the
   project; you create it yourself in step 6.
3. The MySQL username and password that you normally use. **They are never written into the project files** - you type them into a local `.env` file (step 7).

## 6. Create the MySQL database

Open a terminal and log in to MySQL (it will ask for *your* password):

```
mysql -u root -p
```

(Use your own MySQL username instead of `root` if different.) Then run:

```sql
CREATE DATABASE student_management_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SHOW DATABASES;
EXIT;
```

You can also create the database in MySQL Workbench with the same `CREATE DATABASE` statement.

## 7. Backend setup (terminal 1)

### Windows (PowerShell or Command Prompt)

```
cd backend
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

### macOS / Linux

```
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Now open `backend/.env` in VS Code and fill in **your own** MySQL details:

```
DB_NAME=student_management_db
DB_USER=your_mysql_username      <- change this
DB_PASSWORD=                     <- type YOUR MySQL password here (only on your computer)
DB_HOST=127.0.0.1
DB_PORT=3306
```

`.env` is a local file and is ignored by `.gitignore`; it is not part of the submission.
If you prefer, you can set `DB_USER`, `DB_PASSWORD`, etc. as normal environment variables instead.

### PyMySQL setup

PyMySQL is installed by `requirements.txt` (no extra step). It is activated in
`backend/StudentManagementProject/settings.py` with `pymysql.install_as_MySQLdb()`, which makes
Django's standard MySQL engine (`django.db.backends.mysql`) use PyMySQL. The `cryptography`
package in `requirements.txt` is needed by PyMySQL for MySQL 8's default login method.
mysqlclient is **not** used.

### Migrations

Migration files are already included, so only `migrate` is required. The standard commands are:

```
python manage.py makemigrations
python manage.py migrate
```

(`makemigrations` should report "No changes detected"; `migrate` creates the tables in MySQL.)

### Load the sample data (recommended)

The project includes sample departments and students (4 departments, 11 students) so the screens
have something to show. After `migrate`, run:

```
python manage.py loaddata sample_data
```

Run it only once on an empty database (running it again just re-saves the same records). Skip this step if you want to start with an empty system.

### Optional: Django admin user

```
python manage.py createsuperuser
```

Then open http://127.0.0.1:8000/admin/ (admin pages are unstyled when `DJANGO_DEBUG=False`; they still work).

### Start the backend

```
python manage.py runserver 127.0.0.1:8000
```

Check it works: open http://127.0.0.1:8000/api/departments/ in a browser. You should see the Django REST framework page (a list of departments if you loaded the sample data, otherwise `[]`).

## 8. Client setup (terminal 2 - leave the backend running)

### Windows

```
cd client
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver 127.0.0.1:8001
```

### macOS / Linux

```
cd client
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py runserver 127.0.0.1:8001
```

Open **http://127.0.0.1:8001/** in your browser. No client database or migrations are needed.

To point the client at a different API address, set `API_BASE_URL` before starting it, e.g.
`API_BASE_URL=http://127.0.0.1:9000/api` (macOS/Linux) or `set API_BASE_URL=http://127.0.0.1:9000/api` (Windows).

## 9. Using the application

1. Open http://127.0.0.1:8001/ - the dashboard (empty unless you loaded the sample data).
2. **Departments -> + Add Department**: create at least one *active* department.
3. **Students -> + Register Student**: the department dropdown is filled from the API (active departments only).
4. Use View / Edit / Delete, search and the filters. On a student's profile page use **Transfer** and **Update status**.
5. Try deleting a department that has students - the backend refuses with a clear message.

## 10. Business rules and design decisions

- **Department deactivation:** existing students stay linked to their department. Their profile shows the inactive department clearly and they can still be edited while they stay in it. They can only be **transferred to an active department**, and new students can only be registered in active departments.
- **Department deletion:** blocked (HTTP 400 with a clear message) while students exist (`on_delete=PROTECT`).
- **Graduated** students are not counted as active students.
- Department codes are trimmed and saved in upper case. Text fields are trimmed. Duplicate checks for name/code/email/roll number ignore upper/lower case.
- Phone numbers are stored as text so leading zeros are kept.
- Percentage has a database `CHECK` constraint (0–100) in addition to serializer validation.
- List endpoints return plain JSON arrays (no pagination) to keep the client simple.
- Primary keys use Django's default auto id.

## 11. API documentation

Base URL: `http://127.0.0.1:8000/api`. All requests/responses are JSON. Trailing slashes are required.

### Departments

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/departments/` | List. Query: `?search=` (name or code), `?is_active=true\|false` | 200 |
| GET | `/departments/{id}/` | Retrieve one | 200 |
| POST | `/departments/` | Create | 201 |
| PUT | `/departments/{id}/` | Full update | 200 |
| PATCH | `/departments/{id}/` | Partial update | 200 |
| DELETE | `/departments/{id}/` | Delete (400 if it has students) | 204 |
| GET | `/departments/{id}/students/` | Students of the department | 200 |

Every department includes `student_count`.

### Students

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/students/` | List. Query: `?search=` (name or roll number), `?department={id}`, `?status=Active\|Inactive\|Graduated` | 200 |
| GET | `/students/{id}/` | Retrieve one (includes `department_info`) | 200 |
| POST | `/students/` | Register | 201 |
| PUT | `/students/{id}/` | Full update | 200 |
| PATCH | `/students/{id}/` | Partial update / transfer (`{"department": 2}`) | 200 |
| DELETE | `/students/{id}/` | Delete | 204 |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/summary/` | `total_departments`, `total_students`, `active_students`, `inactive_students`, `graduated_students`, `department_wise_counts[]` |

### Errors

- `400` invalid input - field-specific JSON, e.g. `{"email": ["Enter a valid email address."]}`; business errors use `{"detail": "..."}`.
- `404` not found - `{"detail": "Not found."}`
- `405` method not allowed - `{"detail": "Method \"PUT\" not allowed."}`

Example - create a department:

```
POST /api/departments/
{
  "department_name": "Computer Science", "department_code": "cse",
  "description": "", "hod_name": "Dr. Rao", "email": "cse@college.edu",
  "contact_number": "9876543210", "established_date": "2001-05-10", "is_active": true
}
```

## 12. Testing

### Automated backend tests (needs the MySQL server; Django creates and removes a temporary `test_student_management_db`)

```
cd backend
python manage.py test
```

The MySQL user must be allowed to create databases (the `root` user can).

### Postman

See [postman/README.md](postman/README.md). Import
`postman/Student_Department_Management_API.postman_collection.json` and run the collection
(backend must be running). It contains successful and failure requests with test scripts.

### Browser testing

Follow [DEMONSTRATION_CHECKLIST.md](DEMONSTRATION_CHECKLIST.md).

## 13. Troubleshooting

| Problem | Fix |
|---|---|
| `MySQL 8.0.11 or later is required` | Install MySQL 8.0 or newer. MySQL 5.7 is not supported by Django 6. |
| `Access denied for user ...` | Wrong `DB_USER`/`DB_PASSWORD` in `backend/.env`. Test with `mysql -u <user> -p`. |
| `Unknown database 'student_management_db'` | Create the database (section 6). |
| `Can't connect to MySQL server` | Start the MySQL service; check `DB_HOST` / `DB_PORT`. |
| `'cryptography' package is required` | `pip install -r requirements.txt` again (activate the venv first). |
| Client shows "Cannot reach the backend API" | Start the backend on port 8000 (terminal 1); check `API_BASE_URL`. |
| Browser console shows a CORS error | Open the client at exactly `http://127.0.0.1:8001/` (or `localhost:8001`). |
| `Error: That port is already in use` | Stop the other program using the port or close the old terminal. |
| `python` not found on Windows | Use `py` instead of `python` to create the venv. |
| Dropdown has no departments | Create an **active** department first. |

## 14. Screenshots (manual task - pending)

Screenshots must be captured by you from the running application. See
[screenshots/README.md](screenshots/README.md) for the list. None are included in this project.
