import api from './api';

export interface PunchRequest {
  employeeId: string;
  remarks?: string;
}

export interface PunchResponse {
  id: number;
  employeeId: string;
  workDate: string;
  loginTime?: string;
  logoutTime?: string;
  remarks?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EARLY_LEAVE';
}

export interface AttendanceRecord {
  id: number;
  employeeId: string;
  workDate: string;
  loginTime?: string;
  logoutTime?: string;
  remarks?: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EARLY_LEAVE';
  totalHours?: number;
}

export interface AttendanceStatistics {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  averageHours: number;
}

export interface MonthlyReport {
  month: string;
  year: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  averageHours: number;
}

export const attendanceService = {
  punchIn: async (employeeId: string, remarks?: string): Promise<PunchResponse> => {
    const response = await api.post<PunchResponse>('/attendance/punch-in', {
      employeeId,
      remarks,
    });
    return response.data;
  },

  punchOut: async (employeeId: string, remarks?: string): Promise<PunchResponse> => {
    const response = await api.post<PunchResponse>('/attendance/punch-out', {
      employeeId,
      remarks,
    });
    return response.data;
  },

  getTodayStatus: async (employeeId: string): Promise<AttendanceRecord | null> => {
    const response = await api.get<AttendanceRecord | null>(`/attendance/today-status/${employeeId}`);
    return response.data;
  },

  getEmployeeAttendance: async (employeeId: string, startDate?: string, endDate?: string): Promise<AttendanceRecord[]> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get<AttendanceRecord[]>(`/attendance/employee/${employeeId}?${params.toString()}`);
    return response.data;
  },

  getRecentAttendance: async (employeeId: string, limit: number = 10): Promise<AttendanceRecord[]> => {
    const response = await api.get<AttendanceRecord[]>(`/attendance/recent/${employeeId}?limit=${limit}`);
    return response.data;
  },

  getDailyStatistics: async (date?: string): Promise<AttendanceStatistics> => {
    const params = date ? `?date=${date}` : '';
    const response = await api.get<AttendanceStatistics>(`/attendance/daily-statistics${params}`);
    return response.data;
  },

  getMonthlyReport: async (employeeId: string, month: number, year: number): Promise<MonthlyReport> => {
    const response = await api.get<MonthlyReport>(`/attendance/monthly-report/${employeeId}?month=${month}&year=${year}`);
    return response.data;
  },

  getLateArrivals: async (date?: string): Promise<AttendanceRecord[]> => {
    const params = date ? `?date=${date}` : '';
    const response = await api.get<AttendanceRecord[]>(`/attendance/late-arrivals${params}`);
    return response.data;
  },

  getEarlyDepartures: async (date?: string): Promise<AttendanceRecord[]> => {
    const params = date ? `?date=${date}` : '';
    const response = await api.get<AttendanceRecord[]>(`/attendance/early-departures${params}`);
    return response.data;
  },
};
