// Attendance page functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeAttendancePage();
});

function initializeAttendancePage() {
    loadAttendanceData();
    setupAttendanceEventListeners();
    loadEmployeeDropdown();
}

function setupAttendanceEventListeners() {
    // Filter buttons
    const filterBtn = document.querySelector('[onclick="filterAttendance()"]');
    const clearBtn = document.querySelector('[onclick="clearFilters()"]');
    
    if (filterBtn) {
        filterBtn.addEventListener('click', handleFilterAttendance);
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', handleClearFilters);
    }
    
    // Export button
    const exportBtn = document.querySelector('[onclick="exportAttendance()"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', handleExportAttendance);
    }
    
    // Refresh button
    const refreshBtn = document.querySelector('[onclick="refreshAttendance()"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', handleRefreshAttendance);
    }
}

async function loadAttendanceData() {
    try {
        await Promise.all([
            loadAttendanceStats(),
            loadAttendanceRecords()
        ]);
    } catch (error) {
        console.error('Error loading attendance data:', error);
        AppUtils.showToast('Failed to load attendance data', 'error');
    }
}

async function loadAttendanceStats() {
    try {
        // Mock data for demonstration
        const stats = {
            todayAttendance: Math.floor(Math.random() * 50) + 20,
            averageHours: (Math.random() * 4 + 6).toFixed(1),
            lateCount: Math.floor(Math.random() * 10),
            onTimeCount: Math.floor(Math.random() * 30) + 15
        };
        
        updateStatCard('todayAttendance', stats.todayAttendance);
        updateStatCard('averageHours', stats.averageHours + 'h');
        updateStatCard('lateCount', stats.lateCount);
        updateStatCard('onTimeCount', stats.onTimeCount);
    } catch (error) {
        console.error('Error loading attendance stats:', error);
    }
}

async function loadAttendanceRecords() {
    try {
        // Mock attendance records
        const records = generateMockAttendanceRecords();
        displayAttendanceRecords(records);
    } catch (error) {
        console.error('Error loading attendance records:', error);
    }
}

function generateMockAttendanceRecords() {
    const records = [];
    const employees = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown'];
    const statuses = ['present', 'late', 'absent'];
    
    for (let i = 0; i < 20; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        const punchIn = new Date(date);
        punchIn.setHours(9 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));
        
        const punchOut = new Date(punchIn);
        punchOut.setHours(punchIn.getHours() + 8 + Math.floor(Math.random() * 2));
        
        const hoursWorked = ((punchOut - punchIn) / (1000 * 60 * 60)).toFixed(1);
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        records.push({
            id: i + 1,
            employee: employees[Math.floor(Math.random() * employees.length)],
            date: AppUtils.formatDate(date, 'YYYY-MM-DD'),
            punchIn: AppUtils.formatTime(punchIn.toTimeString().split(' ')[0]),
            punchOut: AppUtils.formatTime(punchOut.toTimeString().split(' ')[0]),
            hoursWorked: hoursWorked,
            status: status
        });
    }
    
    return records;
}

function displayAttendanceRecords(records) {
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = records.map(record => `
        <tr>
            <td>${record.employee}</td>
            <td>${record.date}</td>
            <td>${record.punchIn}</td>
            <td>${record.punchOut}</td>
            <td>${record.hoursWorked}h</td>
            <td><span class="status-badge status-${record.status}">${record.status.toUpperCase()}</span></td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="editAttendanceRecord(${record.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteAttendanceRecord(${record.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function updateStatCard(cardId, value) {
    const card = document.getElementById(cardId);
    if (card) {
        card.textContent = value;
    }
}

async function loadEmployeeDropdown() {
    try {
        const employees = await AppUtils.apiRequest('/test/employees');
        const employeeFilter = document.getElementById('employeeFilter');
        const modalEmployeeId = document.getElementById('modalEmployeeId');
        
        if (employeeFilter) {
            employeeFilter.innerHTML = '<option value="">All Employees</option>' +
                employees.map(emp => `<option value="${emp.employeeId}">${emp.name}</option>`).join('');
        }
        
        if (modalEmployeeId) {
            modalEmployeeId.innerHTML = '<option value="">Select Employee</option>' +
                employees.map(emp => `<option value="${emp.employeeId}">${emp.name}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading employee dropdown:', error);
    }
}

function handleFilterAttendance() {
    const employeeId = document.getElementById('employeeFilter').value;
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    const status = document.getElementById('statusFilter').value;
    
    // Apply filters (in a real app, this would make an API call)
    AppUtils.showToast('Filters applied', 'success');
    loadAttendanceRecords();
}

function handleClearFilters() {
    document.getElementById('employeeFilter').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    document.getElementById('statusFilter').value = '';
    
    AppUtils.showToast('Filters cleared', 'success');
    loadAttendanceRecords();
}

function handleExportAttendance() {
    AppUtils.showToast('Exporting attendance data...', 'info');
    // In a real app, this would generate and download a file
    setTimeout(() => {
        AppUtils.showToast('Attendance data exported successfully', 'success');
    }, 2000);
}

function handleRefreshAttendance() {
    loadAttendanceData();
    AppUtils.showToast('Attendance data refreshed', 'success');
}

// Modal functions
function showAddAttendanceModal() {
    AppUtils.showModal('addAttendanceModal');
    // Set today's date as default
    document.getElementById('modalDate').value = new Date().toISOString().split('T')[0];
}

function closeAddAttendanceModal() {
    AppUtils.closeModal('addAttendanceModal');
    AppUtils.clearForm('addAttendanceForm');
}

async function saveAttendanceRecord() {
    try {
        const formData = AppUtils.getFormData('addAttendanceForm');
        
        // Validate form
        if (!formData.employeeId || !formData.date || !formData.punchIn) {
            AppUtils.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        const attendanceData = {
            employeeId: formData.employeeId,
            date: formData.date,
            punchInTime: formData.punchIn,
            punchOutTime: formData.punchOut,
            status: formData.status || 'present',
            notes: formData.notes
        };
        
        await AppUtils.apiRequest('/attendance/manual-entry', {
            method: 'POST',
            body: JSON.stringify(attendanceData)
        });
        
        AppUtils.showToast('Attendance record saved successfully', 'success');
        closeAddAttendanceModal();
        loadAttendanceRecords();
    } catch (error) {
        AppUtils.showToast('Failed to save attendance record: ' + error.message, 'error');
    }
}

function editAttendanceRecord(recordId) {
    AppUtils.showToast(`Editing record ${recordId}`, 'info');
    // In a real app, this would open an edit modal
}

function deleteAttendanceRecord(recordId) {
    if (confirm('Are you sure you want to delete this attendance record?')) {
        AppUtils.showToast(`Deleting record ${recordId}`, 'info');
        // In a real app, this would make a DELETE API call
        loadAttendanceRecords();
    }
}

// Punch in/out functions
async function punchIn() {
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
        loadAttendanceData();
    } catch (error) {
        AppUtils.showToast('Punch in failed: ' + error.message, 'error');
    }
}

async function punchOut() {
    try {
        const employeeId = currentUser?.employeeId || 'EMP001';
        
        await AppUtils.apiRequest(`/attendance/punch-out?employeeId=${employeeId}`, {
            method: 'POST'
        });
        
        AppUtils.showToast('Punch out successful!', 'success');
        loadAttendanceData();
    } catch (error) {
        AppUtils.showToast('Punch out failed: ' + error.message, 'error');
    }
}
