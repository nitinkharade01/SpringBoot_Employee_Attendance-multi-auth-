package com.example.attendance.service;

import com.example.attendance.dto.AuthDtos;
import com.example.attendance.entity.Employee;
import com.example.attendance.exception.ResourceNotFoundException;
import com.example.attendance.exception.UnauthorizedException;
import com.example.attendance.exception.ConflictException;
import com.example.attendance.mapper.EmployeeMapper;
import com.example.attendance.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmployeeMapper employeeMapper;

    public AuthDtos.JwtResponse login(AuthDtos.LoginRequest request) {
        log.info("Login attempt for employee: {}", request.employeeId());
        
        Employee employee = employeeRepository.findByEmployeeId(request.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", request.employeeId()));
        
        if (!passwordEncoder.matches(request.password(), employee.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", employee.getRole().name());
        claims.put("email", employee.getEmail());
        
        String token = jwtService.generateToken(employee.getEmployeeId(), claims);
        String refreshToken = jwtService.generateRefreshToken(employee.getEmployeeId());
        
        log.info("Login successful for employee: {}", request.employeeId());
        return new AuthDtos.JwtResponse(
            token, 
            refreshToken, 
            employee.getRole().name(), 
            employee.getEmployeeId(),
            employee.getName(),
            employee.getEmail(),
            jwtService.extractExpiration(token).getTime()
        );
    }

    public Optional<Employee> findByEmployeeId(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId);
    }


    public AuthDtos.JwtResponse register(AuthDtos.RegisterRequest request) {
        log.info("Registration attempt for employee: {}", request.employeeId());
        
        if (employeeRepository.existsByEmployeeId(request.employeeId())) {
            throw new ConflictException("Employee ID already exists");
        }
        
        if (employeeRepository.existsByEmail(request.email())) {
            throw new ConflictException("Email already exists");
        }

        Employee employee = Employee.builder()
                .employeeId(request.employeeId())
                .name(request.name())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(Employee.Role.EMPLOYEE)
                .build();

        Employee savedEmployee = employeeRepository.save(employee);
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", savedEmployee.getRole().name());
        claims.put("email", savedEmployee.getEmail());
        
        String token = jwtService.generateToken(savedEmployee.getEmployeeId(), claims);
        String refreshToken = jwtService.generateRefreshToken(savedEmployee.getEmployeeId());
        
        log.info("Registration successful for employee: {}", request.employeeId());
        return new AuthDtos.JwtResponse(
            token, 
            refreshToken, 
            savedEmployee.getRole().name(), 
            savedEmployee.getEmployeeId(),
            savedEmployee.getName(),
            savedEmployee.getEmail(),
            jwtService.extractExpiration(token).getTime()
        );
    }

    public AuthDtos.JwtResponse refreshToken(String refreshToken) {
        log.info("Refresh token request");
        
        if (!jwtService.isRefreshTokenValid(refreshToken)) {
            throw new UnauthorizedException("Invalid or expired refresh token");
        }
        
        String employeeId = jwtService.extractUsername(refreshToken);
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", employeeId));
        
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", employee.getRole().name());
        claims.put("email", employee.getEmail());
        
        String token = jwtService.generateToken(employeeId, claims);
        String newRefreshToken = jwtService.generateRefreshToken(employeeId);
        
        log.info("Token refreshed successfully for employee: {}", employeeId);
        return new AuthDtos.JwtResponse(
            token, 
            newRefreshToken, 
            employee.getRole().name(), 
            employee.getEmployeeId(),
            employee.getName(),
            employee.getEmail(),
            jwtService.extractExpiration(token).getTime()
        );
    }

    @Transactional(readOnly = true)
    public List<AuthDtos.EmployeeResponse> getAllEmployees() {
        List<Employee> employees = employeeRepository.findAll();
        return employees.stream()
            .map(employeeMapper::toResponse)
            .collect(Collectors.toList());
    }
}
