# API Documentation

## Base URL
```
http://localhost:8081/api/v1
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Endpoints

### Authentication

#### POST /auth/login
Authenticate user and receive JWT token.

**Request:**
```json
{
  "employeeId": "EMP001",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "ADMIN",
  "employeeId": "EMP001",
  "name": "Admin User",
  "email": "admin@company.com",
  "expiresIn": 86400000
}
```

#### POST /auth/register
Register a new employee.

**Request:**
```json
{
  "employeeId": "EMP006",
  "name": "John Doe",
  "email": "john.doe@company.com",
  "password": "Password123!"
}
```

**Response:** Same as login response

#### POST /auth/refresh
Refresh access token using refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** Same as login response

#### GET /auth/employees
Get all employees (Admin/HR/Manager only).

**Response:**
```json
[
  {
    "id": 1,
    "employeeId": "EMP001",
    "name": "Admin User",
    "email": "admin@company.com",
    "role": "ADMIN",
    "hasFingerprint": false,
    "hasFaceData": false
  }
]
```

### Attendance

#### POST /attendance/punch-in
Record employee punch in.

**Request:**
```json
{
  "employeeId": "EMP001"
}
```

**Response:**
```json
{
  "message": "Punched in successfully",
  "punchTime": "2024-01-15T09:00:00",
  "status": "PRESENT",
  "attendanceId": 1
}
```

#### POST /attendance/punch-out
Record employee punch out.

**Request:**
```
POST /attendance/punch-out?employeeId=EMP001
```

**Response:**
```json
{
  "message": "Punched out successfully",
  "logoutTime": "2024-01-15T17:00:00",
  "workHours": 8.0,
  "status": "PRESENT"
}
```

#### GET /attendance/record
Get attendance record for specific date.

**Request:**
```
GET /attendance/record?employeeId=EMP001&date=2024-01-15
```

**Response:**
```json
{
  "id": 1,
  "employeeId": "EMP001",
  "employeeName": "Admin User",
  "date": "2024-01-15",
  "checkInTime": "2024-01-15T09:00:00",
  "checkOutTime": "2024-01-15T17:00:00",
  "workHours": 8.0,
  "status": "PRESENT",
  "remarks": null
}
```

#### GET /attendance/employee/{employeeId}
Get employee attendance for date range.

**Request:**
```
GET /attendance/employee/EMP001?startDate=2024-01-01&endDate=2024-01-31
```

**Response:**
```json
[
  {
    "id": 1,
    "employeeId": "EMP001",
    "employeeName": "Admin User",
    "date": "2024-01-15",
    "checkInTime": "2024-01-15T09:00:00",
    "checkOutTime": "2024-01-15T17:00:00",
    "workHours": 8.0,
    "status": "PRESENT",
    "remarks": null
  }
]
```

#### GET /attendance/statistics/daily
Get daily attendance statistics (Admin/HR/Manager only).

**Request:**
```
GET /attendance/statistics/daily?date=2024-01-15
```

**Response:**
```json
{
  "date": "2024-01-15",
  "totalEmployees": 10,
  "presentEmployees": 8,
  "absentEmployees": 2,
  "lateArrivals": 1,
  "earlyDepartures": 0,
  "averageWorkHours": 7.8
}
```

#### GET /attendance/reports/monthly
Generate monthly attendance report (Admin/HR/Manager only).

**Request:**
```
GET /attendance/reports/monthly?year=2024&month=1
```

**Response:**
```json
{
  "year": 2024,
  "month": 1,
  "totalEmployees": 10,
  "totalWorkingDays": 22,
  "employeeSummaries": [
    {
      "employeeId": "EMP001",
      "employeeName": "Admin User",
      "totalDays": 22,
      "presentDays": 20,
      "absentDays": 2,
      "lateDays": 1,
      "totalWorkHours": 160.0,
      "averageWorkHours": 8.0
    }
  ],
  "overallStatistics": {
    "date": "2024-01-31",
    "totalEmployees": 10,
    "presentEmployees": 8,
    "absentEmployees": 2,
    "lateArrivals": 1,
    "earlyDepartures": 0,
    "averageWorkHours": 7.8
  }
}
```

#### POST /attendance/manual-entry
Create manual attendance entry (Admin/HR only).

**Request:**
```json
{
  "employeeId": "EMP001",
  "date": "2024-01-15",
  "loginTime": "2024-01-15T09:00:00",
  "logoutTime": "2024-01-15T17:00:00",
  "workHours": 8.0,
  "status": "PRESENT"
}
```

**Response:** AttendanceResponse

#### PUT /attendance/record/{attendanceId}
Update attendance record (Admin/HR only).

**Request:**
```json
{
  "loginTime": "2024-01-15T09:00:00",
  "logoutTime": "2024-01-15T17:00:00",
  "workHours": 8.0,
  "status": "PRESENT"
}
```

**Response:** AttendanceResponse

#### DELETE /attendance/record/{attendanceId}
Delete attendance record (Admin only).

**Response:** 204 No Content

## Error Responses

### 400 Bad Request
```json
{
  "timestamp": "2024-01-15T10:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Invalid input data",
  "fieldErrors": {
    "employeeId": "Employee ID is required"
  }
}
```

### 401 Unauthorized
```json
{
  "timestamp": "2024-01-15T10:00:00",
  "status": 401,
  "error": "Unauthorized",
  "message": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "timestamp": "2024-01-15T10:00:00",
  "status": 403,
  "error": "Forbidden",
  "message": "Access denied"
}
```

### 404 Not Found
```json
{
  "timestamp": "2024-01-15T10:00:00",
  "status": 404,
  "error": "Not Found",
  "message": "Employee not found with identifier: EMP999"
}
```

### 409 Conflict
```json
{
  "timestamp": "2024-01-15T10:00:00",
  "status": 409,
  "error": "Conflict",
  "message": "Employee ID already exists"
}
```

### 500 Internal Server Error
```json
{
  "timestamp": "2024-01-15T10:00:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

## Status Codes

- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `204 No Content`: Request successful, no content to return
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict
- `500 Internal Server Error`: Server error

