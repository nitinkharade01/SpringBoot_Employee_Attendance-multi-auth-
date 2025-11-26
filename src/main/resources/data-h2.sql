-- Sample data for Attendance Management System (H2 compatible)
-- Note: Passwords are BCrypt encoded for "Password123!"

INSERT INTO employees (employee_id, name, email, password_hash, role, created_at, updated_at) VALUES
('EMP001', 'Admin User', 'admin@company.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'ADMIN', CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP()),
('EMP002', 'John Doe', 'john.doe@company.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'EMPLOYEE', CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP()),
('EMP003', 'Jane Smith', 'jane.smith@company.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'EMPLOYEE', CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP()),
('EMP004', 'Mike Johnson', 'mike.johnson@company.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'EMPLOYEE', CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP()),
('EMP005', 'Sarah Wilson', 'sarah.wilson@company.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'EMPLOYEE', CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP()),
('EMP006', 'Nitin', 'kharaden7@gmail.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADMIN', CURRENT_TIMESTAMP(), CURRENT_TIMESTAMP());

