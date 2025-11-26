package com.example.attendance.dto;

import jakarta.validation.constraints.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AttendanceDtos {

    public record PunchRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId
    ) {}

    public record PunchResponse(
            String message,
            LocalDateTime punchTime,
            String status,
            Long attendanceId
    ) {}

    public record LogoutResponse(
            String message,
            LocalDateTime logoutTime,
            Double workHours,
            String status
    ) {}

    public record AttendanceRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId,
            @NotNull(message = "Date is required")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {}

    public record AttendanceResponse(
            Long id,
            String employeeId,
            String employeeName,
            LocalDate date,
            LocalDateTime checkInTime,
            LocalDateTime checkOutTime,
            Double workHours,
            String status,
            String remarks
    ) {}

    public record AttendanceStatistics(
            LocalDate date,
            int totalEmployees,
            int presentEmployees,
            int absentEmployees,
            int lateArrivals,
            int earlyDepartures,
            double averageWorkHours
    ) {}

    public record EmployeeAttendanceSummary(
            String employeeId,
            String employeeName,
            int totalDays,
            int presentDays,
            int absentDays,
            int lateDays,
            double totalWorkHours,
            double averageWorkHours
    ) {}

    public record MonthlyReport(
            int year,
            int month,
            int totalEmployees,
            int totalWorkingDays,
            List<EmployeeAttendanceSummary> employeeSummaries,
            AttendanceStatistics overallStatistics
    ) {}

    public record ManualEntryRequest(
            @NotBlank(message = "Employee ID is required")
            String employeeId,
            @NotNull(message = "Date is required")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @NotNull(message = "Login time is required")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime loginTime,
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime logoutTime,
            Double workHours,
            String status
    ) {}

    public record UpdateAttendanceRequest(
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime loginTime,
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime logoutTime,
            Double workHours,
            String status
    ) {}
}
