# Backend - StudentManagementProject

Django 6.0 + Django REST Framework API backed by MySQL (PyMySQL only). Runs on http://127.0.0.1:8000/.

Quick start (full instructions are in the root `README.md`):

```
python -m venv venv                  # Windows: py -m venv venv
source venv/bin/activate             # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                 # Windows: copy .env.example .env  -> then add YOUR MySQL user/password
python manage.py migrate
python manage.py loaddata sample_data      # optional: 4 sample departments + 11 students
python manage.py runserver 127.0.0.1:8000
```

The database `student_management_db` must exist first:
`CREATE DATABASE student_management_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`

Run the automated tests: `python manage.py test`
