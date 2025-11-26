package com.example.attendance.controller;

import com.example.attendance.dto.AuthDtos;
import com.example.attendance.service.AuthService;
// import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
// @Tag(name = "Authentication", description = "Authentication management APIs")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthDtos.JwtResponse> login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        log.info("Login attempt for employee: {}", request.employeeId());
        
        AuthDtos.JwtResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<AuthDtos.JwtResponse> register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        log.info("Registering new employee: {}", request.employeeId());
        
        AuthDtos.JwtResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthDtos.JwtResponse> refreshToken(@Valid @RequestBody AuthDtos.RefreshTokenRequest request) {
        log.info("Refresh token request");
        AuthDtos.JwtResponse response = authService.refreshToken(request.refreshToken());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employees")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<List<AuthDtos.EmployeeResponse>> getAllEmployees() {
        List<AuthDtos.EmployeeResponse> employees = authService.getAllEmployees();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "message", "Service is running"));
    }
}
