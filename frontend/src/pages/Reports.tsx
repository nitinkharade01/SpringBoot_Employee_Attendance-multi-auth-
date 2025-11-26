import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService, MonthlyReport, AttendanceRecord } from '../services/attendanceService';
import { toast } from 'react-toastify';

const Reports: React.FC = () => {
  const { user } = useAuth();
  const [monthlyReport, setMonthlyReport] = useState<MonthlyReport | null>(null);
  const [lateArrivals, setLateArrivals] = useState<AttendanceRecord[]>([]);
  const [earlyDepartures, setEarlyDepartures] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<number>(dayjs().month() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(dayjs().year());
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());

  useEffect(() => {
    if (user) {
      loadMonthlyReport();
    }
  }, [user, selectedMonth, selectedYear]);

  useEffect(() => {
    loadDailyReports();
  }, [selectedDate]);

  const loadMonthlyReport = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const report = await attendanceService.getMonthlyReport(
        user.employeeId,
        selectedMonth,
        selectedYear
      );
      setMonthlyReport(report);
    } catch (error) {
      toast.error('Failed to load monthly report');
    } finally {
      setLoading(false);
    }
  };

  const loadDailyReports = async () => {
    try {
      const date = selectedDate?.format('YYYY-MM-DD');
      const [late, early] = await Promise.all([
        attendanceService.getLateArrivals(date),
        attendanceService.getEarlyDepartures(date),
      ]);
      setLateArrivals(late);
      setEarlyDepartures(early);
    } catch (error) {
      toast.error('Failed to load daily reports');
    }
  };

  const formatTime = (time: string | undefined) => {
    return time ? new Date(time).toLocaleTimeString() : '-';
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Reports & Analytics
      </Typography>

      <Grid container spacing={3}>
        {/* Monthly Report */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Report
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={3}>
                    <FormControl fullWidth>
                      <InputLabel>Month</InputLabel>
                      <Select
                        value={selectedMonth}
                        label="Month"
                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <MenuItem key={i + 1} value={i + 1}>
                            {dayjs().month(i).format('MMMM')}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <FormControl fullWidth>
                      <InputLabel>Year</InputLabel>
                      <Select
                        value={selectedYear}
                        label="Year"
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                      >
                        {Array.from({ length: 5 }, (_, i) => {
                          const year = dayjs().year() - 2 + i;
                          return (
                            <MenuItem key={year} value={year}>
                              {year}
                            </MenuItem>
                          );
                        })}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Button
                      variant="contained"
                      onClick={loadMonthlyReport}
                      disabled={loading}
                      fullWidth
                    >
                      {loading ? <CircularProgress size={24} /> : 'Generate Report'}
                    </Button>
                  </Grid>
                </Grid>
              </LocalizationProvider>

              {monthlyReport && (
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="primary">
                        {monthlyReport.totalDays}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Days
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {monthlyReport.presentDays}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Present Days
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="error.main">
                        {monthlyReport.absentDays}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Absent Days
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">
                        {monthlyReport.averageHours.toFixed(1)}h
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Avg Hours
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Daily Reports */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Late Arrivals
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Box sx={{ mb: 2 }}>
                  <DatePicker
                    label="Select Date"
                    value={selectedDate}
                    onChange={(newValue) => setSelectedDate(newValue)}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Box>
              </LocalizationProvider>

              {lateArrivals.length === 0 ? (
                <Alert severity="info">No late arrivals for the selected date.</Alert>
              ) : (
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Login Time</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {lateArrivals.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{record.employeeId}</TableCell>
                          <TableCell>{formatTime(record.loginTime)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Early Departures
              </Typography>

              {earlyDepartures.length === 0 ? (
                <Alert severity="info">No early departures for the selected date.</Alert>
              ) : (
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Employee</TableCell>
                        <TableCell>Logout Time</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {earlyDepartures.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{record.employeeId}</TableCell>
                          <TableCell>{formatTime(record.logoutTime)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
