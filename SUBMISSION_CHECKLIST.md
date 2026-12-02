# Submission Checklist

Legend: **VERIFIED** = actually executed during development. **PENDING (manual)** = you must do it.

## Deliverables included

- [x] Backend source: `backend/` (settings, `departments/`, `students/`: models, serializers, views, urls)
- [x] Client source: `client/` (settings, `portal/`, templates, CSS, JavaScript)
- [x] Migration files: `backend/departments/migrations/0001_initial.py`, `backend/students/migrations/0001_initial.py`
- [x] Sample data fixture: `backend/departments/fixtures/sample_data.json` (4 departments, 11 students; load with `python manage.py loaddata sample_data`) - VERIFIED loading into a fresh database
- [x] PyMySQL-only configuration (no mysqlclient, no SQLite)
- [x] `requirements.txt` for both projects, `backend/.env.example` (no real credentials)
- [x] Root `README.md` with setup, migration, run, test and troubleshooting instructions
- [x] Postman collection (successful and failure scenarios, with test scripts)
- [x] `screenshots/README.md` (instructions only)
- [x] `DEMONSTRATION_CHECKLIST.md`

## What was verified during development

| Item | Result |
|---|---|
| `manage.py check`, `makemigrations --check` (No changes detected), `migrate` on a freshly created MySQL database through PyMySQL | VERIFIED (MySQL 9.7.4) |
| Fresh virtual environment built from `backend/requirements.txt` (Django 6.0.10, DRF, PyMySQL) | VERIFIED |
| 22 automated backend tests (`python manage.py test`) - validation rules, CRUD, PUT/PATCH, search/filters, transfer, inactive department, delete protection, dashboard | VERIFIED - all pass |
| Postman collection executed with Newman against the running backend: 51 requests, 94 assertions | VERIFIED - 0 failures |
| MySQL schema: PK, unique keys, FK, CHECK(percentage 0-100) enforced by MySQL itself | VERIFIED |
| CORS preflight from `http://127.0.0.1:8001` | VERIFIED |
| Browser run (desktop): add department, duplicate error display, client-side validation, register student, transfer, status update, edit student in an inactive department, delete refusal, search/filter, dashboard numbers, network-failure message | VERIFIED |
| Phone-size layout: no horizontal overflow, menu toggle works | VERIFIED (basic check) |

## Not verified / manual tasks (be honest in your demonstration)

- [ ] **Screenshots (8)** - PENDING (manual). See `screenshots/README.md`. None were fabricated.
- [ ] **Run in the Postman desktop app** - the collection was run with Newman (the Postman command-line runner), not the desktop app. PENDING (manual): import and run it, then take the Postman screenshots.
- [ ] **Run on Windows** and on **MySQL 8.0.x** - not available during development (tested on macOS with MySQL 9.7.4). Django 6.0 officially supports MySQL 8.0.11+; the Windows commands in the README follow standard practice but were not executed.
- [ ] Put your own MySQL credentials in `backend/.env` before demonstrating (never submit `.env`).
- [ ] MySQL Workbench screenshots / verification of tables - PENDING (manual).

## Before you submit

- [ ] `backend/.env` is not inside the ZIP (only `.env.example`).
- [ ] No `venv/`, `__pycache__/`, `.pyc` files in the ZIP.
- [ ] Screenshots added to `screenshots/` (and the status table in `screenshots/README.md` updated).
