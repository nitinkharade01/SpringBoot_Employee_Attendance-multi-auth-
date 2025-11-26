// Reports page functionality
let attendanceChart, departmentChart, hoursChart, statusChart;

document.addEventListener('DOMContentLoaded', function() {
    initializeReportsPage();
});

function initializeReportsPage() {
    loadReportsData();
    setupReportsEventListeners();
    initializeCharts();
}

function setupReportsEventListeners() {
    // Filter buttons
    const filterBtn = document.querySelector('[onclick="loadReportData()"]');
    const clearBtn = document.querySelector('[onclick="clearReportFilters()"]');
    
    if (filterBtn) {
        filterBtn.addEventListener('click', handleLoadReportData);
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', handleClearReportFilters);
    }
    
    // Export button
    const exportBtn = document.querySelector('[onclick="exportData()"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', handleExportData);
    }
    
    // Generate report button
    const generateBtn = document.querySelector('[onclick="generateReport()"]');
    if (generateBtn) {
        generateBtn.addEventListener('click', handleGenerateReport);
    }
    
    // Refresh button
    const refreshBtn = document.querySelector('[onclick="refreshReport()"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', handleRefreshReport);
    }
}

async function loadReportsData() {
    try {
        await Promise.all([
            loadReportStats(),
            loadDetailedReport(),
            loadTopPerformers()
        ]);
    } catch (error) {
        console.error('Error loading reports data:', error);
        AppUtils.showToast('Failed to load reports data', 'error');
    }
}

async function loadReportStats() {
    try {
        // Mock data for demonstration
        const stats = {
            totalAttendance: Math.floor(Math.random() * 1000) + 500,
            attendanceRate: Math.floor(Math.random() * 20) + 80,
            averageHours: (Math.random() * 4 + 6).toFixed(1),
            lateArrivals: Math.floor(Math.random() * 50) + 10
        };
        
        updateStatCard('totalAttendance', stats.totalAttendance);
        updateStatCard('attendanceRate', stats.attendanceRate + '%');
        updateStatCard('averageHours', stats.averageHours + 'h');
        updateStatCard('lateArrivals', stats.lateArrivals);
    } catch (error) {
        console.error('Error loading report stats:', error);
    }
}

async function loadDetailedReport() {
    try {
        const records = generateMockReportRecords();
        displayDetailedReport(records);
    } catch (error) {
        console.error('Error loading detailed report:', error);
    }
}

async function loadTopPerformers() {
    try {
        const performers = generateMockTopPerformers();
        displayTopPerformers(performers);
    } catch (error) {
        console.error('Error loading top performers:', error);
    }
}

function generateMockReportRecords() {
    const records = [];
    const employees = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown'];
    const statuses = ['present', 'late', 'absent'];
    
    for (let i = 0; i < 15; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        const punchIn = new Date(date);
        punchIn.setHours(9 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));
        
        const punchOut = new Date(punchIn);
        punchOut.setHours(punchIn.getHours() + 8 + Math.floor(Math.random() * 2));
        
        const hoursWorked = ((punchOut - punchIn) / (1000 * 60 * 60)).toFixed(1);
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const overtime = hoursWorked > 8 ? (hoursWorked - 8).toFixed(1) : '0';
        
        records.push({
            employee: employees[Math.floor(Math.random() * employees.length)],
            date: AppUtils.formatDate(date, 'YYYY-MM-DD'),
            punchIn: AppUtils.formatTime(punchIn.toTimeString().split(' ')[0]),
            punchOut: AppUtils.formatTime(punchOut.toTimeString().split(' ')[0]),
            hours: hoursWorked,
            status: status,
            overtime: overtime
        });
    }
    
    return records;
}

function generateMockTopPerformers() {
    const performers = [
        { rank: 1, name: 'John Doe', department: 'IT', attendanceRate: 98, totalHours: 160, punctuality: 95 },
        { rank: 2, name: 'Jane Smith', department: 'HR', attendanceRate: 96, totalHours: 158, punctuality: 92 },
        { rank: 3, name: 'Mike Johnson', department: 'Finance', attendanceRate: 94, totalHours: 155, punctuality: 90 },
        { rank: 4, name: 'Sarah Wilson', department: 'IT', attendanceRate: 92, totalHours: 152, punctuality: 88 },
        { rank: 5, name: 'David Brown', department: 'Operations', attendanceRate: 90, totalHours: 150, punctuality: 85 }
    ];
    
    return performers;
}

function displayDetailedReport(records) {
    const tbody = document.getElementById('reportTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = records.map(record => `
        <tr>
            <td>${record.employee}</td>
            <td>${record.date}</td>
            <td>${record.punchIn}</td>
            <td>${record.punchOut}</td>
            <td>${record.hours}h</td>
            <td><span class="status-badge status-${record.status}">${record.status.toUpperCase()}</span></td>
            <td>${record.overtime}h</td>
        </tr>
    `).join('');
}

function displayTopPerformers(performers) {
    const tbody = document.getElementById('topPerformersTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = performers.map(performer => `
        <tr>
            <td>#${performer.rank}</td>
            <td>${performer.name}</td>
            <td>${performer.department}</td>
            <td>${performer.attendanceRate}%</td>
            <td>${performer.totalHours}h</td>
            <td>${performer.punctuality}%</td>
        </tr>
    `).join('');
}

function updateStatCard(cardId, value) {
    const card = document.getElementById(cardId);
    if (card) {
        card.textContent = value;
    }
}

function initializeCharts() {
    initializeAttendanceTrendChart();
    initializeDepartmentChart();
    initializeHoursChart();
    initializeStatusChart();
}

function initializeAttendanceTrendChart() {
    const ctx = document.getElementById('attendanceTrendChart');
    if (!ctx) return;
    
    const data = {
        labels: generateDateLabels(7),
        datasets: [{
            label: 'Attendance',
            data: [65, 70, 68, 72, 75, 73, 78],
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
        }]
    };
    
    attendanceChart = new Chart(ctx, {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function initializeDepartmentChart() {
    const ctx = document.getElementById('departmentChart');
    if (!ctx) return;
    
    const data = {
        labels: ['IT', 'HR', 'Finance', 'Operations'],
        datasets: [{
            data: [85, 78, 82, 75],
            backgroundColor: [
                '#667eea',
                '#f093fb',
                '#4facfe',
                '#43e97b'
            ]
        }]
    };
    
    departmentChart = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function initializeHoursChart() {
    const ctx = document.getElementById('hoursChart');
    if (!ctx) return;
    
    const data = {
        labels: ['0-4h', '4-6h', '6-8h', '8-10h', '10h+'],
        datasets: [{
            label: 'Employees',
            data: [2, 5, 15, 8, 3],
            backgroundColor: '#667eea'
        }]
    };
    
    hoursChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function initializeStatusChart() {
    const ctx = document.getElementById('statusChart');
    if (!ctx) return;
    
    const data = {
        labels: ['Present', 'Late', 'Absent'],
        datasets: [{
            data: [75, 15, 10],
            backgroundColor: [
                '#28a745',
                '#ffc107',
                '#dc3545'
            ]
        }]
    };
    
    statusChart = new Chart(ctx, {
        type: 'pie',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function generateDateLabels(days) {
    const labels = [];
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return labels;
}

function changeChartPeriod(period) {
    // Update chart data based on period
    AppUtils.showToast(`Chart updated for ${period}`, 'info');
    
    // Update button states
    document.querySelectorAll('.chart-controls .btn').forEach(btn => {
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
    });
    event.target.classList.remove('btn-secondary');
    event.target.classList.add('btn-primary');
}

function handleLoadReportData() {
    const reportType = document.getElementById('reportType').value;
    const reportDate = document.getElementById('reportDate').value;
    const reportEmployee = document.getElementById('reportEmployee').value;
    const reportDepartment = document.getElementById('reportDepartment').value;
    
    AppUtils.showToast('Loading report data...', 'info');
    loadReportsData();
}

function handleClearReportFilters() {
    document.getElementById('reportType').value = 'daily';
    document.getElementById('reportDate').value = '';
    document.getElementById('reportEmployee').value = '';
    document.getElementById('reportDepartment').value = '';
    
    AppUtils.showToast('Filters cleared', 'success');
    loadReportsData();
}

function handleExportData() {
    AppUtils.showToast('Exporting report data...', 'info');
    // In a real app, this would generate and download a file
    setTimeout(() => {
        AppUtils.showToast('Report data exported successfully', 'success');
    }, 2000);
}

function handleGenerateReport() {
    AppUtils.showToast('Generating report...', 'info');
    // In a real app, this would generate a PDF report
    setTimeout(() => {
        AppUtils.showToast('Report generated successfully', 'success');
    }, 3000);
}

function handleRefreshReport() {
    loadReportsData();
    AppUtils.showToast('Report data refreshed', 'success');
}

// Chart update functions
function updateAttendanceTrendChart(data) {
    if (attendanceChart) {
        attendanceChart.data.datasets[0].data = data;
        attendanceChart.update();
    }
}

function updateDepartmentChart(data) {
    if (departmentChart) {
        departmentChart.data.datasets[0].data = data;
        departmentChart.update();
    }
}

function updateHoursChart(data) {
    if (hoursChart) {
        hoursChart.data.datasets[0].data = data;
        hoursChart.update();
    }
}

function updateStatusChart(data) {
    if (statusChart) {
        statusChart.data.datasets[0].data = data;
        statusChart.update();
    }
}
