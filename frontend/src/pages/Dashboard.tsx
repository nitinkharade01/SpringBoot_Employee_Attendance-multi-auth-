import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  AccessTime,
  People,
  TrendingUp,
  Schedule,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService, AttendanceStatistics, AttendanceRecord } from '../services/attendanceService';
import { toast } from 'react-toastify';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [statistics, setStatistics] = useState<AttendanceStatistics | null>(null);
  const [todayStatus, setTodayStatus] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [punchLoading, setPunchLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [stats, status] = await Promise.all([
        attendanceService.getDailyStatistics(),
        user ? attendanceService.getTodayStatus(user.employeeId) : Promise.resolve(null),
      ]);
      setStatistics(stats);
      setTodayStatus(status);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handlePunchIn = async () => {
    if (!user) return;
    
    try {
      setPunchLoading(true);
      await attendanceService.punchIn(user.employeeId);
      toast.success('Punched in successfully!');
      loadDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to punch in');
    } finally {
      setPunchLoading(false);
    }
  };

  const handlePunchOut = async () => {
    if (!user) return;
    
    try {
      setPunchLoading(true);
      await attendanceService.punchOut(user.employeeId);
      toast.success('Punched out successfully!');
      loadDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to punch out');
    } finally {
      setPunchLoading(false);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'PRESENT': return 'success';
      case 'LATE': return 'warning';
      case 'ABSENT': return 'error';
      case 'EARLY_LEAVE': return 'info';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.name}!
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        {new Date().toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Today's Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Today's Status
              </Typography>
              {todayStatus ? (
                <Box>
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Chip
                      label={todayStatus.status}
                      color={getStatusColor(todayStatus.status) as any}
                      size="small"
                    />
                    {todayStatus.loginTime && (
                      <Typography variant="body2" color="text.secondary">
                        In: {new Date(todayStatus.loginTime).toLocaleTimeString()}
                      </Typography>
                    )}
                    {todayStatus.logoutTime && (
                      <Typography variant="body2" color="text.secondary">
                        Out: {new Date(todayStatus.logoutTime).toLocaleTimeString()}
                      </Typography>
                    )}
                  </Box>
                  <Box display="flex" gap={1}>
                    {!todayStatus.loginTime && (
                      <Button
                        variant="contained"
                        startIcon={<AccessTime />}
                        onClick={handlePunchIn}
                        disabled={punchLoading}
                        size="small"
                      >
                        Punch In
                      </Button>
                    )}
                    {todayStatus.loginTime && !todayStatus.logoutTime && (
                      <Button
                        variant="outlined"
                        startIcon={<AccessTime />}
                        onClick={handlePunchOut}
                        disabled={punchLoading}
                        size="small"
                      >
                        Punch Out
                      </Button>
                    )}
                  </Box>
                </Box>
              ) : (
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    No attendance record for today
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AccessTime />}
                    onClick={handlePunchIn}
                    disabled={punchLoading}
                    size="small"
                  >
                    Punch In
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<Schedule />}
                  onClick={() => window.location.href = '/attendance'}
                  fullWidth
                >
                  View Attendance
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<TrendingUp />}
                  onClick={() => window.location.href = '/reports'}
                  fullWidth
                >
                  View Reports
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Statistics */}
        {statistics && (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <People color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" color="primary">
                  {statistics.totalEmployees}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Employees
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <AccessTime color="success" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" color="success.main">
                  {statistics.presentToday}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Present Today
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <TrendingUp color="warning" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" color="warning.main">
                  {statistics.lateToday}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Late Today
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Schedule color="info" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" color="info.main">
                  {statistics.averageHours.toFixed(1)}h
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Avg Hours
                </Typography>
              </Paper>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default Dashboard;
