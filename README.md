# Employee Attendance Management System

A production-ready Spring Boot application for managing employee attendance with multi-role authentication (Admin, HR, Manager, Employee).

## Features

- **Multi-Role Authentication**: Support for Admin, HR, Manager, and Employee roles
- **JWT-Based Security**: Secure token-based authentication with refresh tokens
- **Attendance Tracking**: Punch in/out functionality with automatic status calculation
- **Reporting & Analytics**: Daily statistics, monthly reports, and employee summaries
- **RESTful API**: Clean, well-documented REST endpoints
- **Database Optimization**: Indexed queries and optimized JPA usage
- **Environment-Based Configuration**: Support for multiple profiles (dev, prod)
- **Exception Handling**: Comprehensive error handling with custom exceptions
- **Clean Architecture**: Layered architecture with DTOs, mappers, and service interfaces

## Technology Stack

- **Java 17**
- **Spring Boot 3.2.0**
- **Spring Security** with JWT
- **Spring Data JPA**
- **MySQL** (H2 for development)
- **Lombok**
- **Maven**

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+ (or use H2 for development)
- IDE (IntelliJ IDEA, Eclipse, or VS Code)

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd SpringBoot_Employee_Attendance(multi-auth)
```

### 2. Configure Database

#### Option A: MySQL (Production)

1. Create a MySQL database:
```sql
CREATE DATABASE attendance_db;
```

2. Update `application.yml` or set environment variables:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/attendance_db
    username: your_username
    password: your_password
```

#### Option B: H2 (Development)

The application can use H2 in-memory database for development. No additional setup required.

### 3. Configure Environment Variables

Create a `.env` file or set environment variables:

```bash
# Database Configuration
DATABASE_URL=jdbc:mysql://localhost:3306/attendance_db
DATABASE_USERNAME=root
DATABASE_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your-secret-key-minimum-32-characters-long-for-security
JWT_EXPIRATION=86400000
JWT_REFRESH_EXPIRATION=604800000

# Server Configuration
SERVER_PORT=8081

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080
```

### 4. Build and Run

```bash
# Build the project
mvn clean install

# Run with default profile
mvn spring-boot:run

# Run with dev profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Run with prod profile
mvn spring-boot:run -Dspring-boot.run.profiles=prod
```

### 5. Access the Application

- **API Base URL**: `http://localhost:8081/api/v1`
- **Health Check**: `http://localhost:8081/actuator/health`
- **Swagger UI**: `http://localhost:8081/swagger-ui.html` (if enabled)

## Default Credentials

The application initializes with sample data. Default credentials:

- **Admin**: 
  - Employee ID: `EMP001`
  - Password: `Password123!`
- **Employee**: 
  - Employee ID: `EMP002`
  - Password: `Password123!`

## API Documentation

### Authentication Endpoints

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "employeeId": "EMP001",
  "password": "Password123!"
}
```

#### Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "employeeId": "EMP006",
  "name": "John Doe",
  "email": "john.doe@company.com",
  "password": "Password123!"
}
```

#### Refresh Token
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

### Attendance Endpoints

#### Punch In
```http
POST /api/v1/attendance/punch-in
Authorization: Bearer <token>
Content-Type: application/json

{
  "employeeId": "EMP001"
}
```

#### Punch Out
```http
POST /api/v1/attendance/punch-out?employeeId=EMP001
Authorization: Bearer <token>
```

#### Get Today's Status
```http
GET /api/v1/attendance/status/today?employeeId=EMP001
Authorization: Bearer <token>
```

#### Get Employee Attendance
```http
GET /api/v1/attendance/employee/{employeeId}?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

#### Get Daily Statistics (Admin/HR/Manager)
```http
GET /api/v1/attendance/statistics/daily?date=2024-01-15
Authorization: Bearer <token>
```

#### Generate Monthly Report (Admin/HR/Manager)
```http
GET /api/v1/attendance/reports/monthly?year=2024&month=1
Authorization: Bearer <token>
```

## Role-Based Access Control

### Roles and Permissions

- **ADMIN**: Full access to all endpoints
- **HR**: Access to attendance management, reports, and statistics
- **MANAGER**: Access to reports and statistics for their team
- **EMPLOYEE**: Access to own attendance records and punch in/out

### Endpoint Access Matrix

| Endpoint | ADMIN | HR | MANAGER | EMPLOYEE |
|----------|-------|----|---------|----------|
| `/api/v1/auth/**` | ✅ | ✅ | ✅ | ✅ |
| `/api/v1/attendance/punch-in` | ✅ | ✅ | ✅ | ✅ |
| `/api/v1/attendance/punch-out` | ✅ | ✅ | ✅ | ✅ |
| `/api/v1/attendance/reports/**` | ✅ | ✅ | ✅ | ❌ |
| `/api/v1/attendance/statistics/**` | ✅ | ✅ | ✅ | ❌ |
| `/api/v1/admin/**` | ✅ | ❌ | ❌ | ❌ |

## Configuration

### Application Properties

Key configuration options in `application.yml`:

```yaml
# Attendance Business Rules
attendance:
  business:
    standard-start-time: 09:00
    standard-end-time: 17:00
    standard-work-hours: 8.0
    late-grace-period-minutes: 15
    minimum-work-hours-for-full-day: 6.0
    minimum-work-hours-for-half-day: 4.0

# CORS Configuration
cors:
  allowed-origins: http://localhost:3000,http://localhost:8080
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS,PATCH
  allow-credentials: true
```

### Profiles

- **dev**: Development profile with debug logging and test endpoints enabled
- **prod**: Production profile with optimized settings and security hardening
- **default**: Standard configuration

## Database Schema

### Employees Table
- `id` (Primary Key)
- `employee_id` (Unique, Indexed)
- `name`
- `email` (Unique, Indexed)
- `password_hash`
- `role` (Indexed)
- `fingerprint_template`
- `face_embedding`
- `created_at`
- `updated_at`

### Attendance Table
- `id` (Primary Key)
- `employee_id_fk` (Foreign Key, Indexed)
- `work_date` (Indexed)
- `login_time`
- `logout_time`
- `work_hours`
- `status` (Indexed)
- `remarks`
- `created_at`
- `updated_at`

## Security Features

1. **JWT Authentication**: Secure token-based authentication
2. **Password Encryption**: BCrypt password hashing
3. **Role-Based Access Control**: Fine-grained permissions
4. **CORS Configuration**: Configurable cross-origin resource sharing
5. **Environment Variables**: Sensitive data stored in environment variables
6. **Input Validation**: Comprehensive request validation
7. **Exception Handling**: Secure error messages without exposing internals

## Development

### Running Tests

```bash
mvn test
```

### Code Quality

The project follows:
- **SOLID Principles**
- **Clean Architecture**
- **RESTful API Design**
- **Spring Boot Best Practices**

### Project Structure

```
src/main/java/com/example/attendance/
├── config/          # Configuration classes
├── controller/      # REST controllers
├── dto/            # Data Transfer Objects
├── entity/         # JPA entities
├── exception/       # Custom exceptions
├── mapper/         # DTO mappers
├── repository/     # Data access layer
└── service/        # Business logic layer
```

## Deployment

### Docker Deployment

1. Build Docker image:
```bash
docker build -t attendance-system .
```

2. Run container:
```bash
docker run -p 8081:8081 \
  -e DATABASE_URL=jdbc:mysql://host.docker.internal:3306/attendance_db \
  -e DATABASE_USERNAME=root \
  -e DATABASE_PASSWORD=password \
  -e JWT_SECRET=your-secret-key \
  attendance-system
```

### Production Checklist

- [ ] Set strong JWT secret (minimum 32 characters)
- [ ] Configure production database
- [ ] Set appropriate CORS origins
- [ ] Enable HTTPS
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Review security settings
- [ ] Disable test endpoints
- [ ] Configure connection pooling
- [ ] Set up backup strategy

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify database credentials
   - Check database is running
   - Verify network connectivity

2. **JWT Token Issues**
   - Ensure JWT_SECRET is set
   - Check token expiration settings
   - Verify token format in requests

3. **CORS Errors**
   - Update CORS_ALLOWED_ORIGINS
   - Verify frontend URL matches configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue in the repository.

## Changelog

### Version 1.0.0
- Initial production release
- Multi-role authentication
- Attendance tracking
- Reporting and analytics
- RESTful API
- Security enhancements

