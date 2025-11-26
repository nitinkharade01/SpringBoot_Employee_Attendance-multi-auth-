package com.example.attendance.service;

import com.example.attendance.config.BusinessConfig;
import com.example.attendance.dto.AttendanceDtos.*;
import com.example.attendance.entity.Attendance;
import com.example.attendance.entity.Employee;
import com.example.attendance.exception.BadRequestException;
import com.example.attendance.exception.ConflictException;
import com.example.attendance.exception.ResourceNotFoundException;
import com.example.attendance.mapper.AttendanceMapper;
import com.example.attendance.repository.AttendanceRepository;
import com.example.attendance.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceMapper attendanceMapper;
    private final BusinessConfig businessConfig;

    public PunchResponse punchIn(PunchRequest request) {
        log.info("Punch in request for employee: {}", request.employeeId());
        
        Employee employee = employeeRepository.findByEmployeeId(request.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", request.employeeId()));
        
        LocalDate today = LocalDate.now();
        
        // Check if already punched in today
        if (attendanceRepository.findTodayAttendance(employee, today).isPresent()) {
            throw new ConflictException("Already punched in today");
        }
        
        LocalDateTime now = LocalDateTime.now();
        Attendance.Status status = determinePunchInStatus(now);
        
        Attendance attendance = Attendance.builder()
                .employee(employee)
                .workDate(today)
                .loginTime(now)
                .status(status)
                .build();
        
        Attendance savedAttendance = attendanceRepository.save(attendance);
        
        log.info("Punch in successful for employee: {} at {}", request.employeeId(), savedAttendance.getLoginTime());
        return new PunchResponse(
                "Punched in successfully",
                savedAttendance.getLoginTime(),
                savedAttendance.getStatus().name(),
                savedAttendance.getId()
        );
    }

    private Attendance.Status determinePunchInStatus(LocalDateTime loginTime) {
        LocalDateTime standardStart = LocalDateTime.of(LocalDate.now(), businessConfig.getStandardStartTime());
        LocalDateTime lateThreshold = standardStart.plusMinutes(businessConfig.getLateGracePeriodMinutes());
        
        if (loginTime.isAfter(lateThreshold)) {
            return Attendance.Status.LATE;
        }
        return Attendance.Status.PRESENT;
    }

    public LogoutResponse punchOut(String employeeId) {
        log.info("Punch out request for employee: {}", employeeId);
        
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", employeeId));
        
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository.findTodayAttendance(employee, today)
                .orElseThrow(() -> new BadRequestException("No punch in record found for today"));
        
        if (attendance.getLogoutTime() != null) {
            throw new ConflictException("Already punched out today");
        }
        
        LocalDateTime now = LocalDateTime.now();
        attendance.setLogoutTime(now);
        
        // Calculate work hours
        double workHours = ChronoUnit.MINUTES.between(attendance.getLoginTime(), now) / 60.0;
        attendance.setWorkHours(workHours);
        
        // Update status based on work hours
        updateAttendanceStatus(attendance);
        
        Attendance savedAttendance = attendanceRepository.save(attendance);
        
        log.info("Punch out successful for employee: {} with {} hours", employeeId, savedAttendance.getWorkHours());
        return new LogoutResponse(
                "Punched out successfully",
                savedAttendance.getLogoutTime(),
                savedAttendance.getWorkHours(),
                savedAttendance.getStatus().name()
        );
    }

    private void updateAttendanceStatus(Attendance attendance) {
        if (attendance.getWorkHours() != null) {
            if (attendance.getWorkHours() < businessConfig.getMinimumWorkHoursForHalfDay()) {
                attendance.setStatus(Attendance.Status.ABSENT);
            } else if (attendance.getWorkHours() < businessConfig.getMinimumWorkHoursForFullDay()) {
                attendance.setStatus(Attendance.Status.HALF_DAY);
            }
        }
    }

    @Transactional(readOnly = true)
    public AttendanceResponse getAttendance(AttendanceRequest request) {
        log.info("Get attendance request for employee: {} on date: {}", request.employeeId(), request.date());
        
        Employee employee = employeeRepository.findByEmployeeId(request.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", request.employeeId()));
        
        Attendance attendance = attendanceRepository.findTodayAttendance(employee, request.date())
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record", 
                    String.format("employeeId=%s, date=%s", request.employeeId(), request.date())));
        
        return attendanceMapper.toResponse(attendance);
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getEmployeeAttendance(String employeeId, LocalDate startDate, LocalDate endDate) {
        log.info("Get employee attendance request for: {} from {} to {}", employeeId, startDate, endDate);
        
        if (startDate.isAfter(endDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
        
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", employeeId));
        
        List<Attendance> attendances = attendanceRepository.findAttendanceByEmployeeAndDateRange(
                employee, startDate, endDate);
        
        return attendances.stream()
                .map(attendanceMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<AttendanceResponse> getRecentAttendance(String employeeId, LocalDate startDate, Pageable pageable) {
        log.info("Get recent attendance request for: {} from {}", employeeId, startDate);
        
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee", employeeId));
        
        LocalDate endDate = LocalDate.now();
        
        if (startDate.isAfter(endDate)) {
            throw new BadRequestException("Start date cannot be in the future");
        }
        
        Page<Attendance> attendances = attendanceRepository.findByEmployeeAndWorkDateBetween(
                employee, startDate, endDate, pageable);
        
        return attendances.map(attendanceMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public AttendanceStatistics getDailyStatistics(LocalDate date) {
        log.info("Get daily statistics request for date: {}", date);
        
        List<Attendance> attendances = attendanceRepository.findByWorkDate(date);
        
        int totalEmployees = (int) employeeRepository.count();
        int presentEmployees = (int) attendances.stream()
                .filter(a -> a.getStatus() == Attendance.Status.PRESENT || 
                            a.getStatus() == Attendance.Status.LATE ||
                            a.getStatus() == Attendance.Status.HALF_DAY)
                .count();
        int absentEmployees = totalEmployees - presentEmployees;
        
        LocalDateTime standardStart = LocalDateTime.of(date, businessConfig.getStandardStartTime());
        LocalDateTime lateThreshold = standardStart.plusMinutes(businessConfig.getLateGracePeriodMinutes());
        
        int lateArrivals = (int) attendances.stream()
                .filter(a -> a.getLoginTime() != null && a.getLoginTime().isAfter(lateThreshold))
                .count();
        
        LocalDateTime standardEnd = LocalDateTime.of(date, businessConfig.getStandardEndTime());
        int earlyDepartures = (int) attendances.stream()
                .filter(a -> a.getLogoutTime() != null && a.getLogoutTime().isBefore(standardEnd))
                .count();
        
        double averageWorkHours = attendances.stream()
                .filter(a -> a.getWorkHours() != null)
                .mapToDouble(Attendance::getWorkHours)
                .average()
                .orElse(0.0);
        
        return new AttendanceStatistics(
                date,
                totalEmployees,
                presentEmployees,
                absentEmployees,
                lateArrivals,
                earlyDepartures,
                averageWorkHours
        );
    }

    @Transactional(readOnly = true)
    public List<EmployeeAttendanceSummary> getEmployeeAttendanceSummary(LocalDate startDate, LocalDate endDate) {
        log.info("Get employee attendance summary request from {} to {}", startDate, endDate);
        
        if (startDate.isAfter(endDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
        
        List<Employee> employees = employeeRepository.findAll();
        LocalDateTime lateThreshold = LocalDateTime.of(LocalDate.now(), businessConfig.getStandardStartTime())
                .plusMinutes(businessConfig.getLateGracePeriodMinutes());
        
        return employees.stream()
                .map(employee -> {
                    List<Attendance> attendances = attendanceRepository.findAttendanceByEmployeeAndDateRange(
                            employee, startDate, endDate);
                    
                    int totalDays = (int) ChronoUnit.DAYS.between(startDate, endDate) + 1;
                    int presentDays = (int) attendances.stream()
                            .filter(a -> a.getStatus() == Attendance.Status.PRESENT || 
                                        a.getStatus() == Attendance.Status.LATE ||
                                        a.getStatus() == Attendance.Status.HALF_DAY)
                            .count();
                    int absentDays = totalDays - presentDays;
                    
                    int lateDays = (int) attendances.stream()
                            .filter(a -> a.getLoginTime() != null && a.getLoginTime().isAfter(lateThreshold))
                            .count();
                    
                    double totalWorkHours = attendances.stream()
                            .filter(a -> a.getWorkHours() != null)
                            .mapToDouble(Attendance::getWorkHours)
                            .sum();
                    
                    double averageWorkHours = presentDays > 0 ? totalWorkHours / presentDays : 0.0;
                    
                    return new EmployeeAttendanceSummary(
                            employee.getEmployeeId(),
                            employee.getName(),
                            totalDays,
                            presentDays,
                            absentDays,
                            lateDays,
                            totalWorkHours,
                            averageWorkHours
                    );
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MonthlyReport generateMonthlyReport(int year, int month) {
        log.info("Generate monthly report request for {}-{}", year, month);
        
        if (month < 1 || month > 12) {
            throw new BadRequestException("Invalid month. Must be between 1 and 12");
        }
        
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        
        List<EmployeeAttendanceSummary> employeeSummaries = getEmployeeAttendanceSummary(startDate, endDate);
        AttendanceStatistics overallStatistics = getDailyStatistics(endDate);
        
        return new MonthlyReport(
                year,
                month,
                (int) employeeRepository.count(),
                endDate.getDayOfMonth(),
                employeeSummaries,
                overallStatistics
        );
    }

    public AttendanceResponse createManualEntry(ManualEntryRequest request) {
        log.info("Manual entry request for employee: {} on date: {}", request.employeeId(), request.date());
        
        Employee employee = employeeRepository.findByEmployeeId(request.employeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee", request.employeeId()));
        
        // Check if attendance already exists for this date
        if (attendanceRepository.findTodayAttendance(employee, request.date()).isPresent()) {
            throw new ConflictException("Attendance record already exists for this date");
        }
        
        // Calculate work hours if not provided
        Double workHours = request.workHours();
        if (workHours == null && request.logoutTime() != null) {
            workHours = ChronoUnit.MINUTES.between(request.loginTime(), request.logoutTime()) / 60.0;
        }
        
        // Determine status
        Attendance.Status status = determineStatus(request.loginTime(), request.logoutTime(), workHours);
        
        Attendance attendance = Attendance.builder()
                .employee(employee)
                .workDate(request.date())
                .loginTime(request.loginTime())
                .logoutTime(request.logoutTime())
                .workHours(workHours)
                .status(status)
                .remarks(request.status())
                .build();
        
        Attendance savedAttendance = attendanceRepository.save(attendance);
        log.info("Manual entry created successfully for employee: {}", request.employeeId());
        
        return attendanceMapper.toResponse(savedAttendance);
    }

    public AttendanceResponse updateAttendance(Long attendanceId, UpdateAttendanceRequest request) {
        log.info("Update attendance request for record: {}", attendanceId);
        
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", String.valueOf(attendanceId)));
        
        if (request.loginTime() != null) {
            attendance.setLoginTime(request.loginTime());
        }
        
        if (request.logoutTime() != null) {
            attendance.setLogoutTime(request.logoutTime());
        }
        
        // Recalculate work hours if times are updated
        if (attendance.getLoginTime() != null && attendance.getLogoutTime() != null) {
            double workHours = ChronoUnit.MINUTES.between(attendance.getLoginTime(), attendance.getLogoutTime()) / 60.0;
            attendance.setWorkHours(workHours);
        } else if (request.workHours() != null) {
            attendance.setWorkHours(request.workHours());
        }
        
        // Update status
        if (request.status() != null) {
            try {
                attendance.setStatus(Attendance.Status.valueOf(request.status()));
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid status: " + request.status());
            }
        } else {
            updateAttendanceStatus(attendance);
        }
        
        Attendance savedAttendance = attendanceRepository.save(attendance);
        log.info("Attendance updated successfully for record: {}", attendanceId);
        
        return attendanceMapper.toResponse(savedAttendance);
    }

    public void deleteAttendance(Long attendanceId) {
        log.info("Delete attendance request for record: {}", attendanceId);
        
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance", String.valueOf(attendanceId)));
        
        attendanceRepository.delete(attendance);
        log.info("Attendance deleted successfully for record: {}", attendanceId);
    }

    private Attendance.Status determineStatus(LocalDateTime loginTime, LocalDateTime logoutTime, Double workHours) {
        if (loginTime == null) {
            return Attendance.Status.ABSENT;
        }
        
        LocalDateTime standardStart = LocalDateTime.of(loginTime.toLocalDate(), businessConfig.getStandardStartTime());
        LocalDateTime lateThreshold = standardStart.plusMinutes(businessConfig.getLateGracePeriodMinutes());
        
        if (loginTime.isAfter(lateThreshold)) {
            return Attendance.Status.LATE;
        }
        
        if (workHours != null) {
            if (workHours < businessConfig.getMinimumWorkHoursForHalfDay()) {
                return Attendance.Status.ABSENT;
            } else if (workHours < businessConfig.getMinimumWorkHoursForFullDay()) {
                return Attendance.Status.HALF_DAY;
            }
        }
        
        return Attendance.Status.PRESENT;
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getLateArrivals(LocalDate date) {
        log.info("Get late arrivals request for date: {}", date);
        
        List<Attendance> attendances = attendanceRepository.findByWorkDate(date);
        LocalDateTime lateThreshold = LocalDateTime.of(date, businessConfig.getStandardStartTime())
                .plusMinutes(businessConfig.getLateGracePeriodMinutes());
        
        return attendances.stream()
                .filter(a -> a.getLoginTime() != null && a.getLoginTime().isAfter(lateThreshold))
                .map(attendanceMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getEarlyDepartures(LocalDate date) {
        log.info("Get early departures request for date: {}", date);
        
        List<Attendance> attendances = attendanceRepository.findByWorkDate(date);
        LocalDateTime standardEnd = LocalDateTime.of(date, businessConfig.getStandardEndTime());
        
        return attendances.stream()
                .filter(a -> a.getLogoutTime() != null && a.getLogoutTime().isBefore(standardEnd))
                .map(attendanceMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getShortWorkDays(LocalDate date) {
        log.info("Get short work days request for date: {}", date);
        
        List<Attendance> attendances = attendanceRepository.findByWorkDate(date);
        
        return attendances.stream()
                .filter(a -> a.getWorkHours() != null && 
                        a.getWorkHours() < businessConfig.getStandardWorkHours())
                .map(attendanceMapper::toResponse)
                .collect(Collectors.toList());
    }
}
