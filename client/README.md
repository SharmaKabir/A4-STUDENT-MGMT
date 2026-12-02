# Client - StudentManagementClient

A separate Django project that only serves HTML pages. It has **no models and no database**: JavaScript
(Fetch API) loads and saves all data through the backend API. Runs on http://127.0.0.1:8001/.

```
python -m venv venv                  # Windows: py -m venv venv
source venv/bin/activate             # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver 127.0.0.1:8001
```

The backend must be running first. API address: environment variable `API_BASE_URL`
(default `http://127.0.0.1:8000/api`, see `StudentManagementClient/settings.py`).

Pages: `/` dashboard, `/departments/`, `/departments/new/`, `/departments/<id>/`,
`/departments/<id>/edit/`, `/students/`, `/students/new/`, `/students/<id>/`, `/students/<id>/edit/`.

JavaScript: `static/js/app.js` (shared Fetch helper) plus one file per page. CSS: `static/css/style.css`.
