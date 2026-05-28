# EmpManage - Employee Management SaaS Dashboard

Full-stack Employee Management SaaS platform built with React, Redux Toolkit, Node.js, Express, and MongoDB.

## Prerequisites

- Node.js >= 16.x
- MongoDB installed and running locally (or MongoDB Atlas URI)
- npm >= 8.x

## Project Structure

```
├── src/                    # Frontend React app
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   ├── redux/              # Redux store and slices
│   ├── services/           # Axios API services
│   ├── hooks/              # Custom hooks
│   ├── layouts/            # Layout components
│   └── utils/              # Utilities and constants
├── server/                 # Backend Node.js app
│   ├── controllers/        # Route controllers
│   ├── routes/             # Express routes
│   ├── models/             # Mongoose models
│   ├── middleware/          # Auth, error handling, upload
│   ├── utils/              # Helpers, token generation
│   └── config/             # Database config
├── public/                 # Static files
├── .env                    # Frontend environment variables
├── .env.example            # Example env file
└── SETUP.md                # This file
```

## Quick Start

### 1. Clone and Install

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..
```

### 2. Configure Environment

**Backend** (`server/.env`):
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/employee_management
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-in-production
JWT_EXPIRE=1h
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

**Frontend** (`.env`):
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Start MongoDB

Make sure MongoDB is running:
```bash
mongod
```

### 4. Seed the Database (Optional - creates demo data)

```bash
cd server && npm run seed
```

This creates:
- **Super Admin**: admin@company.com / password123
- **Manager**: manager@company.com / password123
- **10 Employees**: alice@company.com through jack@company.com / password123
- 6 Departments
- 30 days of attendance records
- Sample leaves, tasks, and notifications

### 5. Start the Application

**Run both frontend and backend:**

Option A - Two terminals:
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
npm start
```

Option B - Using concurrently (requires `npm install concurrently --save-dev`):
```bash
npm run dev
```

The app runs at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Employees
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List employees (paginated) |
| GET | `/api/employees/stats` | Employee statistics |
| GET | `/api/employees/:id` | Get employee details |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Deactivate employee |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance/checkin` | Check in |
| POST | `/api/attendance/checkout` | Check out |
| GET | `/api/attendance/me` | My attendance records |
| GET | `/api/attendance/today` | Today's status |
| GET | `/api/attendance` | All attendance (admin/manager) |

### Leaves
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leaves` | List leaves |
| GET | `/api/leaves/my` | My leaves |
| POST | `/api/leaves` | Create leave request |
| PUT | `/api/leaves/:id/status` | Approve/reject leave |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/:id` | Get task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| PUT | `/api/tasks/:id/status` | Update task status |
| DELETE | `/api/tasks/:id` | Delete task |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/dashboard/monthly-growth` | Monthly employee growth |
| GET | `/api/dashboard/department-distribution` | Dept distribution |
| GET | `/api/dashboard/salary-analytics` | Salary analytics |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get notifications |
| PUT | `/api/notifications/:id/read` | Mark as read |
| PUT | `/api/notifications/read-all` | Mark all as read |

## Role-Based Access

| Feature | Super Admin | Admin | Manager | Employee |
|---------|:-----------:|:-----:|:-------:|:--------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| View Employees | ✅ | ✅ | ✅ | ❌ |
| Create/Edit Employees | ✅ | ✅ | ✅ | ❌ |
| Delete Employees | ✅ | ✅ | ❌ | ❌ |
| Attendance | ✅ | ✅ | ✅ | ✅ (own) |
| Leave Management | ✅ | ✅ | ✅ | ✅ (own) |
| Approve/Reject Leaves | ✅ | ✅ | ✅ | ❌ |
| Task Management | ✅ | ✅ | ✅ | ✅ (own) |
| Settings | ✅ | ✅ | ✅ | ✅ |

## Features

- Modern SaaS UI with Tailwind CSS
- Dark/Light mode
- JWT authentication with refresh tokens
- Role-based access control
- Interactive dashboard with Recharts
- Employee CRUD with search/filter/pagination
- Attendance check-in/check-out system
- Leave request and approval workflow
- Task assignment and tracking
- In-app notifications
- CSV export
- Responsive design
- Loading skeletons and error states
