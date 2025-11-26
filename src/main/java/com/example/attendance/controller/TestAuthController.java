package com.example.attendance.controller;

import com.example.attendance.dto.AuthDtos;
import com.example.attendance.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/test")
@RequiredArgsConstructor
@Slf4j
@org.springframework.context.annotation.Profile("dev")
public class TestAuthController {

    private final AuthService authService;

    @PostMapping("/create-user")
    public ResponseEntity<AuthDtos.JwtResponse> createTestUser(@RequestBody Map<String, String> request) {
        try {
            String employeeId = request.get("employeeId");
            String name = request.get("name");
            String email = request.get("email");
            String password = request.get("password");

            AuthDtos.RegisterRequest registerRequest = new AuthDtos.RegisterRequest(
                    employeeId, name, email, password
            );

            AuthDtos.JwtResponse response = authService.register(registerRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error creating test user: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDtos.JwtResponse> testLogin(@RequestBody Map<String, String> request) {
        try {
            String employeeId = request.get("employeeId");
            String password = request.get("password");

            AuthDtos.LoginRequest loginRequest = new AuthDtos.LoginRequest(employeeId, password);
            AuthDtos.JwtResponse response = authService.login(loginRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error during test login: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            return ResponseEntity.ok(authService.getAllEmployees());
        } catch (Exception e) {
            log.error("Error fetching users: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        }
    }
}
