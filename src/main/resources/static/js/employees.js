// Employees page functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeEmployeesPage();
});

function initializeEmployeesPage() {
    loadEmployeesData();
    setupEmployeesEventListeners();
}

function setupEmployeesEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchEmployee');
    if (searchInput) {
        searchInput.addEventListener('input', AppUtils.debounce(handleSearchEmployees, 300));
    }
    
    // Filter buttons
    const filterBtn = document.querySelector('[onclick="filterEmployees()"]');
    const clearBtn = document.querySelector('[onclick="clearEmployeeFilters()"]');
    
    if (filterBtn) {
        filterBtn.addEventListener('click', handleFilterEmployees);
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', handleClearEmployeeFilters);
    }
    
    // Export button
    const exportBtn = document.querySelector('[onclick="exportEmployees()"]');
    if (exportBtn) {
        exportBtn.addEventListener('click', handleExportEmployees);
    }
    
    // Refresh button
    const refreshBtn = document.querySelector('[onclick="refreshEmployees()"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', handleRefreshEmployees);
    }
}

async function loadEmployeesData() {
    try {
        await Promise.all([
            loadEmployeeStats(),
            loadEmployeesList()
        ]);
    } catch (error) {
        console.error('Error loading employees data:', error);
        AppUtils.showToast('Failed to load employees data', 'error');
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

async function loadEmployeesList() {
    try {
        const employees = await AppUtils.apiRequest('/test/employees');
        displayEmployeesList(employees);
    } catch (error) {
        console.error('Error loading employees list:', error);
    }
}

function displayEmployeesList(employees) {
    const tbody = document.getElementById('employeesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = employees.map(emp => `
        <tr>
            <td>${emp.employeeId}</td>
            <td>${emp.name}</td>
            <td>${emp.email}</td>
            <td>${emp.department || 'IT'}</td>
            <td><span class="status-badge status-${emp.role.toLowerCase()}">${emp.role}</span></td>
            <td><span class="status-badge status-present">Active</span></td>
            <td>${AppUtils.formatDate(emp.createdAt || new Date())}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editEmployee('${emp.employeeId}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteEmployee('${emp.employeeId}')">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="btn btn-sm btn-secondary" onclick="viewEmployeeProfile('${emp.employeeId}')">
                    <i class="fas fa-eye"></i>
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

function getNewEmployeesThisMonth(employees) {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return employees.filter(emp => {
        const joinDate = new Date(emp.createdAt || emp.joinDate);
        return joinDate.getMonth() === currentMonth && joinDate.getFullYear() === currentYear;
    }).length;
}

function handleSearchEmployees() {
    const searchTerm = document.getElementById('searchEmployee').value.toLowerCase();
    const rows = document.querySelectorAll('#employeesTableBody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function handleFilterEmployees() {
    const department = document.getElementById('departmentFilter').value;
    const role = document.getElementById('roleFilter').value;
    const status = document.getElementById('statusFilter').value;
    
    // Apply filters (in a real app, this would make an API call)
    AppUtils.showToast('Filters applied', 'success');
    loadEmployeesList();
}

function handleClearEmployeeFilters() {
    document.getElementById('searchEmployee').value = '';
    document.getElementById('departmentFilter').value = '';
    document.getElementById('roleFilter').value = '';
    document.getElementById('statusFilter').value = '';
    
    AppUtils.showToast('Filters cleared', 'success');
    loadEmployeesList();
}

function handleExportEmployees() {
    AppUtils.showToast('Exporting employees data...', 'info');
    // In a real app, this would generate and download a file
    setTimeout(() => {
        AppUtils.showToast('Employees data exported successfully', 'success');
    }, 2000);
}

function handleRefreshEmployees() {
    loadEmployeesData();
    AppUtils.showToast('Employees data refreshed', 'success');
}

// Modal functions
function showAddEmployeeModal() {
    AppUtils.showModal('addEmployeeModal');
    // Generate next employee ID
    generateNextEmployeeId();
}

function closeAddEmployeeModal() {
    AppUtils.closeModal('addEmployeeModal');
    AppUtils.clearForm('addEmployeeForm');
}

function generateNextEmployeeId() {
    // In a real app, this would get the next ID from the server
    const nextId = 'EMP' + String(Math.floor(Math.random() * 1000) + 1).padStart(3, '0');
    document.getElementById('modalEmployeeId').value = nextId;
}

async function saveEmployee() {
    try {
        const formData = AppUtils.getFormData('addEmployeeForm');
        
        // Validate form
        if (!formData.employeeId || !formData.name || !formData.email || !formData.password) {
            AppUtils.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        if (!AppUtils.validateEmail(formData.email)) {
            AppUtils.showToast('Please enter a valid email address', 'error');
            return;
        }
        
        if (formData.password !== formData.confirmPassword) {
            AppUtils.showToast('Passwords do not match', 'error');
            return;
        }
        
        if (!AppUtils.validatePassword(formData.password)) {
            AppUtils.showToast('Password must be at least 8 characters with uppercase, lowercase, and number', 'error');
            return;
        }
        
        const employeeData = {
            employeeId: formData.employeeId,
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            department: formData.department,
            role: formData.role,
            address: formData.address
        };
        
        await AppUtils.apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(employeeData)
        });
        
        AppUtils.showToast('Employee added successfully', 'success');
        closeAddEmployeeModal();
        loadEmployeesData();
    } catch (error) {
        AppUtils.showToast('Failed to add employee: ' + error.message, 'error');
    }
}

function editEmployee(employeeId) {
    // In a real app, this would load employee data and show edit modal
    AppUtils.showModal('editEmployeeModal');
    document.getElementById('editEmployeeId').value = employeeId;
    
    // Mock data for demonstration
    document.getElementById('editName').value = 'John Doe';
    document.getElementById('editEmail').value = 'john.doe@company.com';
    document.getElementById('editDepartment').value = 'IT';
    document.getElementById('editRole').value = 'EMPLOYEE';
    document.getElementById('editStatus').value = 'active';
}

function closeEditEmployeeModal() {
    AppUtils.closeModal('editEmployeeModal');
    AppUtils.clearForm('editEmployeeForm');
}

async function updateEmployee() {
    try {
        const formData = AppUtils.getFormData('editEmployeeForm');
        const employeeId = document.getElementById('editEmployeeId').value;
        
        if (!AppUtils.validateEmail(formData.email)) {
            AppUtils.showToast('Please enter a valid email address', 'error');
            return;
        }
        
        const employeeData = {
            name: formData.name,
            email: formData.email,
            department: formData.department,
            role: formData.role,
            status: formData.status
        };
        
        await AppUtils.apiRequest(`/employees/${employeeId}`, {
            method: 'PUT',
            body: JSON.stringify(employeeData)
        });
        
        AppUtils.showToast('Employee updated successfully', 'success');
        closeEditEmployeeModal();
        loadEmployeesData();
    } catch (error) {
        AppUtils.showToast('Failed to update employee: ' + error.message, 'error');
    }
}

function deleteEmployee(employeeId) {
    if (confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
        AppUtils.showToast(`Deleting employee ${employeeId}`, 'info');
        // In a real app, this would make a DELETE API call
        loadEmployeesData();
    }
}

function viewEmployeeProfile(employeeId) {
    AppUtils.showToast(`Viewing profile for ${employeeId}`, 'info');
    // In a real app, this would navigate to employee profile page
}
