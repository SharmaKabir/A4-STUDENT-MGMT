# How to Run - Step by Step

Student & Department Management System (Django + DRF + MySQL backend, separate Django client).

**You need:** Python 3.10 or newer and **MySQL 8.0.11 or newer** installed and running (MySQL 5.7 will not work).
Use two terminals while the app runs: one for the backend, one for the client.

## Step 1: Unzip and open the folder

- Unzip `Student_Department_Management_System.zip`.
- In VS Code: File -> Open Folder -> select the `Student_Department_Management_System` folder.
- Open a terminal: Terminal -> New Terminal.

## Step 2: Create the database

Log in to MySQL (it asks for your MySQL password):

```
mysql -u root -p
```

Then, inside MySQL:

```sql
CREATE DATABASE student_management_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

If the `mysql` command is not recognised, create the same database in MySQL Workbench instead.

## Step 3: Set up the backend (terminal 1)

**macOS / Linux**

```
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

**Windows**

```
cd backend
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

## Step 4: Enter your MySQL details

Open `backend/.env` in VS Code and set these three lines:

```
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_PORT=3306
```

Use your own MySQL username and password, and your MySQL port if it is not 3306. Save the file.
(`.env` stays on your computer only. Never share or submit it.)

## Step 5: Create tables, load sample data, start the backend (same terminal)

```
python manage.py migrate
python manage.py loaddata sample_data
python manage.py runserver 127.0.0.1:8000
```

- `loaddata sample_data` adds 4 sample departments and 11 students. Skip it to start with an empty system.
- Check: http://127.0.0.1:8000/api/ should show the Django REST framework page.
- Leave this terminal running.

## Step 6: Start the client (terminal 2)

Open a second terminal with the **+** button in VS Code. It starts in the project root folder.

**macOS / Linux**

```
cd client
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py runserver 127.0.0.1:8001
```

**Windows**

```
cd client
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py runserver 127.0.0.1:8001
```

## Step 7: Use the application

Open **http://127.0.0.1:8001/** in your browser. You should see the dashboard with 4 departments and 11 students
(if you loaded the sample data).

## Optional: Postman

Import `postman/Student_Department_Management_API.postman_collection.json`, then run the collection while the backend is running.

## Optional: automated tests

In the backend terminal (venv active): `python manage.py test`
(the MySQL user must be allowed to create databases; `root` can).

## If something goes wrong

| Problem | Fix |
|---|---|
| `Access denied for user ...` | Wrong `DB_USER` / `DB_PASSWORD` in `backend/.env`. |
| `Unknown database 'student_management_db'` | Do Step 2 again. |
| `Can't connect to MySQL server` | Start the MySQL service; check `DB_HOST` / `DB_PORT`. |
| `MySQL 8.0.11 or later is required` | Your MySQL is too old - install MySQL 8.0 or newer. |
| Client says "Cannot reach the backend API" | The backend (terminal 1) is not running. |
| `python` not found on Windows | Use `py` instead of `python`. |
| Port already in use | Close the old terminal or program using port 8000 / 8001. |

More detail (API list, design decisions, troubleshooting): see `README.md`.
