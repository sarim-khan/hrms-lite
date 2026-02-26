# HRMS Lite

A lightweight Human Resource Management System (HRMS) that allows an admin to manage employee records and track daily attendance.

## Tech Stack

| Layer      | Technology               |
| ---------- | ------------------------ |
| Frontend   | React.js, TailwindCSS    |
| Backend    | Python FastAPI           |
| Database   | MongoDB                  |
| Deployment | Vercel (FE), Render (BE) |

## Features

### Core Features

- **Employee Management** – Add, view, and delete employees (ID, name, email, department)
- **Attendance Management** – Mark daily attendance (Present / Absent) and view records per employee
- **Server-side Validation** – Required fields, valid email, duplicate employee handling, proper HTTP status codes
- **UI States** – Loading spinners, empty states, and error states with retry support

### Bonus Features

- Filter attendance records by date
- Display total present days per employee
- Dashboard summary with employee count, department count, and today's attendance stats

## Project Structure

```
Quess/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # MongoDB connection
│   ├── models.py            # Pydantic models & validation
│   ├── routes/
│   │   ├── employees.py     # Employee CRUD endpoints
│   │   ├── attendance.py    # Attendance endpoints
│   │   └── dashboard.py     # Dashboard summary endpoint
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Dashboard, Employees, Attendance
│   │   ├── services/        # API client (axios)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env
└── README.md
```

## Steps to Run Locally

### Prerequisites

- Node.js (v18+)
- Python (v3.9+)
- MongoDB running locally on `mongodb://localhost:27017`

### Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

The API will run at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.

### Environment Variables

**Backend (`backend/.env`)**

```
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=hrms_lite
```

**Frontend (`frontend/.env`)**

```
VITE_API_URL=http://localhost:8000
```

## API Endpoints

| Method | Endpoint                               | Description               |
| ------ | -------------------------------------- | ------------------------- |
| GET    | `/api/employees/`                      | List all employees        |
| POST   | `/api/employees/`                      | Add a new employee        |
| GET    | `/api/employees/{id}`                  | Get employee by ID        |
| DELETE | `/api/employees/{id}`                  | Delete an employee        |
| POST   | `/api/attendance/`                     | Mark attendance           |
| GET    | `/api/attendance/{id}`                 | Get attendance records    |
| GET    | `/api/attendance/{id}?date=YYYY-MM-DD` | Filter attendance by date |
| GET    | `/api/attendance/{id}/summary`         | Get attendance summary    |
| GET    | `/api/dashboard/`                      | Dashboard summary         |

## Assumptions & Limitations

- Single admin user; no authentication or login is required.
- Leave management, payroll, and advanced HR features are out of scope.
- Employee ID is a string entered by the admin (not auto-generated).
- Attendance can only be marked once per employee per date (duplicate check enforced).
- MongoDB must be running for the backend to start successfully.

## Deployment

- **Frontend**: Deployed on Vercel
- **Backend**: Deployed on Render
- **Database**: MongoDB Atlas (cloud)

Update the `VITE_API_URL` in the frontend `.env` file to point to the deployed backend URL, and the `MONGODB_URL` in the backend `.env` to point to your MongoDB Atlas connection string before deploying.
