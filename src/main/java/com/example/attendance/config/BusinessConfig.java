package com.example.attendance.config;

import lombok.Getter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.time.LocalTime;

@Configuration
@ConfigurationProperties(prefix = "attendance.business")
@Getter
public class BusinessConfig {
    
    /**
     * Standard work start time (default: 9:00 AM)
     */
    private LocalTime standardStartTime = LocalTime.of(9, 0);
    
    /**
     * Standard work end time (default: 5:00 PM)
     */
    private LocalTime standardEndTime = LocalTime.of(17, 0);
    
    /**
     * Standard work hours per day (default: 8.0)
     */
    private Double standardWorkHours = 8.0;
    
    /**
     * Grace period in minutes for late arrival (default: 15 minutes)
     */
    private Integer lateGracePeriodMinutes = 15;
    
    /**
     * Minimum work hours to be considered a full day (default: 6.0)
     */
    private Double minimumWorkHoursForFullDay = 6.0;
    
    /**
     * Minimum work hours to be considered half day (default: 4.0)
     */
    private Double minimumWorkHoursForHalfDay = 4.0;

    public void setStandardStartTime(String time) {
        this.standardStartTime = LocalTime.parse(time);
    }

    public void setStandardEndTime(String time) {
        this.standardEndTime = LocalTime.parse(time);
    }

    public void setStandardWorkHours(Double standardWorkHours) {
        this.standardWorkHours = standardWorkHours;
    }

    public void setLateGracePeriodMinutes(Integer lateGracePeriodMinutes) {
        this.lateGracePeriodMinutes = lateGracePeriodMinutes;
    }

    public void setMinimumWorkHoursForFullDay(Double minimumWorkHoursForFullDay) {
        this.minimumWorkHoursForFullDay = minimumWorkHoursForFullDay;
    }

    public void setMinimumWorkHoursForHalfDay(Double minimumWorkHoursForHalfDay) {
        this.minimumWorkHoursForHalfDay = minimumWorkHoursForHalfDay;
    }
}

