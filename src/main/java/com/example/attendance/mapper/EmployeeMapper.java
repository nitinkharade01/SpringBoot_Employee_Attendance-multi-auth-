package com.example.attendance.mapper;

import com.example.attendance.dto.AuthDtos.EmployeeResponse;
import com.example.attendance.entity.Employee;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    public EmployeeResponse toResponse(Employee employee) {
        if (employee == null) {
            return null;
        }
        
        return new EmployeeResponse(
                employee.getId(),
                employee.getEmployeeId(),
                employee.getName(),
                employee.getEmail(),
                employee.getRole(),
                employee.getFingerprintTemplate() != null && !employee.getFingerprintTemplate().isEmpty(),
                employee.getFaceEmbedding() != null && !employee.getFaceEmbedding().isEmpty()
        );
    }
}

