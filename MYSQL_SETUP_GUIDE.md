# MySQL Database Setup Guide

## Prerequisites
1. **MySQL Server** installed and running
2. **Java 17** or higher
3. **Maven** for building the project

## Database Setup

### 1. Install MySQL (if not already installed)
- Download MySQL from: https://dev.mysql.com/downloads/mysql/
- Install with default settings
- Remember the root password during installation

### 2. Create Database
```sql
-- Connect to MySQL as root user
mysql -u root -p

-- Create the database
CREATE DATABASE attendance_db;

-- Create a dedicated user (optional but recommended)
CREATE USER 'attendance_user'@'localhost' IDENTIFIED BY 'attendance_password';
GRANT ALL PRIVILEGES ON attendance_db.* TO 'attendance_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Update Application Configuration
The application is already configured to use MySQL. If you need to change the database credentials, edit `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/attendance_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
    username: root          # Change to your MySQL username
    password: root123       # Change to your MySQL password
```

## Default Login Credentials

The application comes with pre-configured users:

| Employee ID | Name | Email | Password | Role |
|-------------|------|-------|----------|------|
| EMP001 | Admin User | admin@company.com | Password123! | ADMIN |
| EMP002 | John Doe | john.doe@company.com | Password123! | EMPLOYEE |
| EMP003 | Jane Smith | jane.smith@company.com | Password123! | EMPLOYEE |
| EMP004 | Mike Johnson | mike.johnson@company.com | Password123! | EMPLOYEE |
| EMP005 | Sarah Wilson | sarah.wilson@company.com | Password123! | EMPLOYEE |

## Security Features

### 1. JWT Authentication
- **Access Token**: Valid for 24 hours
- **Refresh Token**: Valid for 7 days
- **Stateless**: No server-side session storage

### 2. Password Security
- **BCrypt encryption** for password hashing
- **Strong password requirements**:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character

### 3. Role-Based Access Control
- **ADMIN**: Full access to all features
- **EMPLOYEE**: Access to attendance and personal features

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/employees` - Get all employees

### Test Endpoints (for development)
- `POST /api/v1/test/create-user` - Create test user
- `POST /api/v1/test/login` - Test login
- `GET /api/v1/test/users` - Get all users

## Running the Application

1. **Start MySQL Server**
2. **Run the application**:
   ```bash
   java -jar target/attendance-1.0.0.jar
   ```
3. **Access the application**:
   - Web Interface: http://localhost:8081
   - Login Page: http://localhost:8081/login.html

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check if MySQL is running
   - Verify database credentials in application.yml
   - Ensure database exists

2. **Authentication Failed**
   - Verify employee ID and password
   - Check if user exists in database
   - Ensure password meets requirements

3. **JWT Token Issues**
   - Check if token is included in Authorization header
   - Verify token format: `Bearer <token>`
   - Check token expiration

### Logs
The application logs authentication attempts and errors. Check the console output for detailed error messages.

## Security Best Practices

1. **Change default passwords** in production
2. **Use environment variables** for sensitive configuration
3. **Enable HTTPS** in production
4. **Regular security updates** for dependencies
5. **Database backup** strategy
6. **Monitor authentication logs**

## Next Steps

1. Set up MySQL database
2. Update database credentials if needed
3. Start the application
4. Test login with default credentials
5. Create additional users as needed
