package com.example.attendance.dto;

import com.example.attendance.entity.Employee;
import jakarta.validation.constraints.*;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId,
            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record RegisterRequest(
            @NotBlank(message = "Employee ID is required")
            @Pattern(regexp = "^EMP\\d{3,6}$", message = "Employee ID must start with EMP followed by 3-6 digits")
            String employeeId,
            @NotBlank(message = "Name is required")
            @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
            String name,
            @NotBlank(message = "Email is required")
            @Email(message = "Email must be valid")
            String email,
            @NotBlank(message = "Password is required")
            @Size(min = 8, message = "Password must be at least 8 characters long")
            @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$", 
                    message = "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character")
            String password
    ) {}

    public record JwtResponse(
            String token,
            String refreshToken,
            String role,
            String employeeId,
            String name,
            String email,
            Long expiresIn
    ) {}

    public record RefreshTokenRequest(
            @NotBlank(message = "Refresh token is required")
            String refreshToken
    ) {}

    public record FingerprintLoginRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId,
            @NotBlank(message = "Fingerprint data is required")
            String fingerprintData
    ) {}

    public record FaceLoginRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId,
            @NotBlank(message = "Face image data is required")
            String faceImageData
    ) {}

    public record EmployeeResponse(
            Long id,
            String employeeId,
            String name,
            String email,
            Employee.Role role,
            boolean hasFingerprint,
            boolean hasFaceData
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            String currentPassword,
            @NotBlank(message = "New password is required")
            @Size(min = 8, message = "Password must be at least 8 characters long")
            String newPassword
    ) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId,
            @NotBlank(message = "New password is required")
            @Size(min = 8, message = "Password must be at least 8 characters long")
            String newPassword
    ) {}
}