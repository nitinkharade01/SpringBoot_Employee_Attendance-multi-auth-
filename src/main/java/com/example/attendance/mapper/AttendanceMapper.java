package com.example.attendance.mapper;

import com.example.attendance.dto.AttendanceDtos.AttendanceResponse;
import com.example.attendance.entity.Attendance;
import org.springframework.stereotype.Component;

@Component
public class AttendanceMapper {

    public AttendanceResponse toResponse(Attendance attendance) {
        if (attendance == null) {
            return null;
        }
        
        return new AttendanceResponse(
                attendance.getId(),
                attendance.getEmployee().getEmployeeId(),
                attendance.getEmployee().getName(),
                attendance.getWorkDate(),
                attendance.getLoginTime(),
                attendance.getLogoutTime(),
                attendance.getWorkHours(),
                attendance.getStatus() != null ? attendance.getStatus().name() : null,
                attendance.getRemarks()
        );
    }
}

