# Postman collection

File: `Student_Department_Management_API.postman_collection.json`

## Import and run

1. Start the backend (`python manage.py runserver 127.0.0.1:8000` in `backend/`).
2. In Postman: **Import** -> choose the JSON file above.
3. The collection variable `base_url` is `http://127.0.0.1:8000/api`. Change it if your backend uses another address.
4. Right-click the collection -> **Run collection** -> **Run** (keep the default order).

The collection is self-contained: the first request generates a random suffix so names, codes,
emails and roll numbers never clash, ids are saved into collection variables automatically, and the
last folder deletes everything that was created, so you can run it again and again.
No passwords or credentials are used by the collection.

## What is inside (51 requests, each with test scripts)

| Folder | Content |
|---|---|
| 1. Departments - success | create (x3), list, retrieve, PUT, PATCH, search by name, search by code, filter active, filter inactive |
| 2. Departments - failures | duplicate name / code / email, invalid email, invalid phone, future date, missing fields, 404, 405 |
| 3. Students - success | register, list, retrieve, PUT, PATCH (partial), search by name, search by roll number, filter by department, filter by status, students of a department, transfer to another active department |
| 4. Students - failures | duplicate roll number / email, invalid email, invalid phone, future date of birth, future admission date, under 16, percentage < 0 and > 100, invalid gender/status, inactive department on create, transfer to inactive department, 404 |
| 5. Dashboard | summary with consistency checks |
| 6. Delete rules and cleanup | department with students is refused (400), delete student (204), deleted student is 404, delete departments (204) |

Requests whose names start with **FAIL** are *expected* failure scenarios: their tests pass when the
backend correctly rejects the request (400 / 404 / 405).

## Command-line run (optional)

```
npx newman run Student_Department_Management_API.postman_collection.json
```

## Screenshots for the assignment

Take them yourself from the Postman Collection Runner / individual requests. See
`../screenshots/README.md`.
