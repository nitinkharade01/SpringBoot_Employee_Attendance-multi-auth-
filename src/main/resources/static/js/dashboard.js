// Dashboard-specific functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

function initializeDashboard() {
    loadDashboardData();
    setupDashboardEventListeners();
}

function setupDashboardEventListeners() {
    // Punch in/out buttons
    const punchInBtn = document.querySelector('[onclick="punchIn()"]');
    const punchOutBtn = document.querySelector('[onclick="punchOut()"]');
    
    if (punchInBtn) {
        punchInBtn.addEventListener('click', handlePunchIn);
    }
    
    if (punchOutBtn) {
        punchOutBtn.addEventListener('click', handlePunchOut);
    }
}

async function loadDashboardData() {
    try {
        await Promise.all([
            loadEmployeeStats(),
            loadAttendanceStats(),
            loadRecentActivity()
        ]);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        AppUtils.showToast('Failed to load dashboard data', 'error');
    }
}

async function loadEmployeeStats() {
    try {
        const employees = await AppUtils.apiRequest('/test/employees');
        const count = await AppUtils.apiRequest('/test/count');
        
        updateStatCard('totalEmployees', count);
        updateStatCard('activeEmployees', employees.length);
        updateStatCard('adminCount', employees.filter(emp => emp.role === 'ADMIN').length);
        updateStatCard('newThisMonth', getNewEmployeesThisMonth(employees));
    } catch (error) {
        console.error('Error loading employee stats:', error);
    }
}

async function loadAttendanceStats() {
    try {
        // Mock data for demonstration
        const today = new Date().toISOString().split('T')[0];
        const attendanceData = {
            presentToday: Math.floor(Math.random() * 50) + 20,
            attendanceRate: Math.floor(Math.random() * 20) + 80,
            lateArrivals: Math.floor(Math.random() * 10),
            averageHours: (Math.random() * 4 + 6).toFixed(1)
        };
        
        updateStatCard('presentToday', attendanceData.presentToday);
        updateStatCard('attendanceRate', attendanceData.attendanceRate + '%');
        updateStatCard('lateArrivals', attendanceData.lateArrivals);
        updateStatCard('averageHours', attendanceData.averageHours + 'h');
    } catch (error) {
        console.error('Error loading attendance stats:', error);
    }
}

async function loadRecentActivity() {
    try {
        // Mock recent activity data
        const activities = [
            {
                icon: 'fa-sign-in-alt',
                title: 'John Doe punched in',
                time: '2 minutes ago'
            },
            {
                icon: 'fa-user-plus',
                title: 'New employee registered',
                time: '15 minutes ago'
            },
            {
                icon: 'fa-sign-out-alt',
                title: 'Jane Smith punched out',
                time: '1 hour ago'
            },
            {
                icon: 'fa-exclamation-triangle',
                title: 'Late arrival alert',
                time: '2 hours ago'
            }
        ];
        
        const activityList = document.getElementById('activityList');
        if (activityList) {
            activityList.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas ${activity.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <h4>${activity.title}</h4>
                        <p>${activity.time}</p>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

function updateStatCard(cardId, value) {
    const card = document.getElementById(cardId);
    if (card) {
        card.textContent = value;
    }
}

function getNewEmployeesThisMonth(employees) {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return employees.filter(emp => {
        const joinDate = new Date(emp.createdAt || emp.joinDate);
        return joinDate.getMonth() === currentMonth && joinDate.getFullYear() === currentYear;
    }).length;
}

async function handlePunchIn() {
    try {
        const employeeId = currentUser?.employeeId || 'EMP001';
        const punchData = {
            employeeId: employeeId,
            timestamp: new Date().toISOString()
        };
        
        await AppUtils.apiRequest('/attendance/punch-in', {
            method: 'POST',
            body: JSON.stringify(punchData)
        });
        
        AppUtils.showToast('Punch in successful!', 'success');
        loadDashboardData(); // Refresh data
    } catch (error) {
        AppUtils.showToast('Punch in failed: ' + error.message, 'error');
    }
}

async function handlePunchOut() {
    try {
        const employeeId = currentUser?.employeeId || 'EMP001';
        
        await AppUtils.apiRequest(`/attendance/punch-out?employeeId=${employeeId}`, {
            method: 'POST'
        });
        
        AppUtils.showToast('Punch out successful!', 'success');
        loadDashboardData(); // Refresh data
    } catch (error) {
        AppUtils.showToast('Punch out failed: ' + error.message, 'error');
    }
}

// Quick action handlers
function navigateTo(page) {
    window.location.href = page;
}

// Refresh dashboard data
function refreshDashboard() {
    loadDashboardData();
    AppUtils.showToast('Dashboard refreshed', 'success');
}

// Auto-refresh every 5 minutes
setInterval(() => {
    loadDashboardData();
}, 5 * 60 * 1000);
