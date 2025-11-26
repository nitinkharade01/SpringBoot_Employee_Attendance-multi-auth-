package com.example.attendance.controller;

import com.example.attendance.dto.AttendanceDtos.*;
import com.example.attendance.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
@Slf4j
public class AttendanceController {

    private final AttendanceService attendanceService;
    @PostMapping("/punch-in")
    public ResponseEntity<PunchResponse> punchIn(@Valid @RequestBody PunchRequest request) {
        log.info("Punch in request for employee: {}", request.employeeId());
        PunchResponse response = attendanceService.punchIn(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/punch-out")
    public ResponseEntity<LogoutResponse> punchOut(@RequestParam String employeeId) {
        log.info("Punch out request for employee: {}", employeeId);
        LogoutResponse response = attendanceService.punchOut(employeeId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/record")
    public ResponseEntity<AttendanceResponse> getAttendanceRecord(
            @RequestParam String employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        log.info("Get attendance record request for employee: {} on date: {}", employeeId, date);
        AttendanceRequest request = new AttendanceRequest(employeeId, date);
        AttendanceResponse response = attendanceService.getAttendance(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<AttendanceResponse>> getEmployeeAttendance(
            @PathVariable String employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        log.info("Get employee attendance request for: {} from {} to {}", employeeId, startDate, endDate);
        List<AttendanceResponse> response = attendanceService.getEmployeeAttendance(employeeId, startDate, endDate);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}/recent")
    public ResponseEntity<Page<AttendanceResponse>> getRecentAttendance(
            @PathVariable String employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            Pageable pageable) {
        log.info("Get recent attendance request for: {} from {}", employeeId, startDate);
        Page<AttendanceResponse> response = attendanceService.getRecentAttendance(employeeId, startDate, pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/statistics/daily")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<AttendanceStatistics> getDailyStatistics(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        log.info("Get daily statistics request for date: {}", date);
        AttendanceStatistics response = attendanceService.getDailyStatistics(date);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/statistics/employee-summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<List<EmployeeAttendanceSummary>> getEmployeeAttendanceSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        log.info("Get employee attendance summary request from {} to {}", startDate, endDate);
        List<EmployeeAttendanceSummary> response = attendanceService.getEmployeeAttendanceSummary(startDate, endDate);
        return ResponseEntity.<List<EmployeeAttendanceSummary>>ok(response);
    }

    @GetMapping("/reports/monthly")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<MonthlyReport> generateMonthlyReport(
            @RequestParam int year,
            @RequestParam int month) {
        log.info("Generate monthly report request for {}-{}", year, month);
        MonthlyReport response = attendanceService.generateMonthlyReport(year, month);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reports/late-arrivals")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<List<AttendanceResponse>> getLateArrivals(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        log.info("Get late arrivals request for date: {}", date);
        List<AttendanceResponse> response = attendanceService.getLateArrivals(date);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reports/early-departures")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<List<AttendanceResponse>> getEarlyDepartures(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        log.info("Get early departures request for date: {}", date);
        List<AttendanceResponse> response = attendanceService.getEarlyDepartures(date);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reports/short-work-days")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<List<AttendanceResponse>> getShortWorkDays(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        log.info("Get short work days request for date: {}", date);
        List<AttendanceResponse> response = attendanceService.getShortWorkDays(date);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/status/today")
    public ResponseEntity<AttendanceResponse> getTodayStatus(@RequestParam String employeeId) {
        log.info("Get today's status request for employee: {}", employeeId);
        LocalDate today = LocalDate.now();
        AttendanceRequest request = new AttendanceRequest(employeeId, today);
        try {
            AttendanceResponse response = attendanceService.getAttendance(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @GetMapping("/status/current")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR', 'MANAGER')")
    public ResponseEntity<List<AttendanceResponse>> getCurrentStatus(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        log.info("Get current status request for date: {}", date);
        List<AttendanceResponse> response = attendanceService.getLateArrivals(date);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/manual-entry")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<AttendanceResponse> manualEntry(@Valid @RequestBody ManualEntryRequest request) {
        log.info("Manual entry request for employee: {} on date: {}", request.employeeId(), request.date());
        AttendanceResponse response = attendanceService.createManualEntry(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/record/{attendanceId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<AttendanceResponse> updateAttendance(
            @PathVariable Long attendanceId,
            @Valid @RequestBody UpdateAttendanceRequest request) {
        log.info("Update attendance request for record: {}", attendanceId);
        AttendanceResponse response = attendanceService.updateAttendance(attendanceId, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/record/{attendanceId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAttendance(@PathVariable Long attendanceId) {
        log.info("Delete attendance request for record: {}", attendanceId);
        attendanceService.deleteAttendance(attendanceId);
        return ResponseEntity.noContent().build();
    }
}
