package com.example.attendance.repository;

import com.example.attendance.entity.Attendance;
import com.example.attendance.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    
    List<Attendance> findByEmployeeAndWorkDateBetween(Employee employee, LocalDate startDate, LocalDate endDate);
    
    List<Attendance> findByEmployeeAndWorkDate(Employee employee, LocalDate workDate);
    
    Optional<Attendance> findByEmployeeAndWorkDateAndLoginTimeIsNotNullAndLogoutTimeIsNull(Employee employee, LocalDate workDate);
    
    @Query("SELECT a FROM Attendance a WHERE a.employee = :employee AND a.workDate = :workDate")
    Optional<Attendance> findTodayAttendance(@Param("employee") Employee employee, @Param("workDate") LocalDate workDate);
    
    List<Attendance> findByEmployeeOrderByWorkDateDesc(Employee employee);
    
    @Query("SELECT a FROM Attendance a WHERE a.employee = :employee AND a.workDate >= :startDate AND a.workDate <= :endDate ORDER BY a.workDate DESC")
    List<Attendance> findAttendanceByEmployeeAndDateRange(@Param("employee") Employee employee, 
                                                          @Param("startDate") LocalDate startDate, 
                                                          @Param("endDate") LocalDate endDate);
    
    List<Attendance> findByWorkDate(LocalDate workDate);
    
    Page<Attendance> findByEmployeeAndWorkDateBetween(Employee employee, LocalDate startDate, LocalDate endDate, Pageable pageable);
}
