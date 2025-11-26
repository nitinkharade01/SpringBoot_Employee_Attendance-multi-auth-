// Settings page functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeSettingsPage();
});

function initializeSettingsPage() {
    loadSettingsData();
    setupSettingsEventListeners();
    loadSystemInfo();
}

function setupSettingsEventListeners() {
    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabName = this.getAttribute('onclick').match(/'([^']+)'/)[1];
            showTab(tabName);
        });
    });
    
    // Save button
    const saveBtn = document.querySelector('[onclick="saveAllSettings()"]');
    if (saveBtn) {
        saveBtn.addEventListener('click', handleSaveAllSettings);
    }
    
    // Backup buttons
    const createBackupBtn = document.querySelector('[onclick="createBackup()"]');
    const restoreBackupBtn = document.querySelector('[onclick="restoreBackup()"]');
    
    if (createBackupBtn) {
        createBackupBtn.addEventListener('click', handleCreateBackup);
    }
    
    if (restoreBackupBtn) {
        restoreBackupBtn.addEventListener('click', handleRestoreBackup);
    }
}

async function loadSettingsData() {
    try {
        // Load settings from localStorage or API
        loadGeneralSettings();
        loadAttendanceSettings();
        loadNotificationSettings();
        loadSecuritySettings();
        loadBackupSettings();
    } catch (error) {
        console.error('Error loading settings data:', error);
        AppUtils.showToast('Failed to load settings', 'error');
    }
}

function loadGeneralSettings() {
    // Load from localStorage or API
    const settings = {
        companyName: localStorage.getItem('companyName') || 'Attendance Pro',
        companyEmail: localStorage.getItem('companyEmail') || 'admin@attendancepro.com',
        timezone: localStorage.getItem('timezone') || 'UTC',
        dateFormat: localStorage.getItem('dateFormat') || 'MM/DD/YYYY',
        companyAddress: localStorage.getItem('companyAddress') || ''
    };
    
    document.getElementById('companyName').value = settings.companyName;
    document.getElementById('companyEmail').value = settings.companyEmail;
    document.getElementById('timezone').value = settings.timezone;
    document.getElementById('dateFormat').value = settings.dateFormat;
    document.getElementById('companyAddress').value = settings.companyAddress;
}

function loadAttendanceSettings() {
    const settings = {
        workStartTime: localStorage.getItem('workStartTime') || '09:00',
        workEndTime: localStorage.getItem('workEndTime') || '17:00',
        lateThreshold: localStorage.getItem('lateThreshold') || '15',
        overtimeThreshold: localStorage.getItem('overtimeThreshold') || '8',
        breakDuration: localStorage.getItem('breakDuration') || '60',
        workingDays: JSON.parse(localStorage.getItem('workingDays') || '["monday","tuesday","wednesday","thursday","friday"]')
    };
    
    document.getElementById('workStartTime').value = settings.workStartTime;
    document.getElementById('workEndTime').value = settings.workEndTime;
    document.getElementById('lateThreshold').value = settings.lateThreshold;
    document.getElementById('overtimeThreshold').value = settings.overtimeThreshold;
    document.getElementById('breakDuration').value = settings.breakDuration;
    
    // Set working days checkboxes
    settings.workingDays.forEach(day => {
        const checkbox = document.querySelector(`input[value="${day}"]`);
        if (checkbox) checkbox.checked = true;
    });
}

function loadNotificationSettings() {
    const settings = {
        emailNotifications: localStorage.getItem('emailNotifications') === 'true',
        lateArrivalAlert: localStorage.getItem('lateArrivalAlert') === 'true',
        absentAlert: localStorage.getItem('absentAlert') === 'true',
        overtimeAlert: localStorage.getItem('overtimeAlert') === 'true',
        notificationEmail: localStorage.getItem('notificationEmail') || 'admin@attendancepro.com'
    };
    
    document.getElementById('emailNotifications').checked = settings.emailNotifications;
    document.getElementById('lateArrivalAlert').checked = settings.lateArrivalAlert;
    document.getElementById('absentAlert').checked = settings.absentAlert;
    document.getElementById('overtimeAlert').checked = settings.overtimeAlert;
    document.getElementById('notificationEmail').value = settings.notificationEmail;
}

function loadSecuritySettings() {
    const settings = {
        requireStrongPassword: localStorage.getItem('requireStrongPassword') === 'true',
        enableTwoFactor: localStorage.getItem('enableTwoFactor') === 'true',
        sessionTimeout: localStorage.getItem('sessionTimeout') === 'true',
        sessionTimeoutMinutes: localStorage.getItem('sessionTimeoutMinutes') || '30',
        maxLoginAttempts: localStorage.getItem('maxLoginAttempts') || '5'
    };
    
    document.getElementById('requireStrongPassword').checked = settings.requireStrongPassword;
    document.getElementById('enableTwoFactor').checked = settings.enableTwoFactor;
    document.getElementById('sessionTimeout').checked = settings.sessionTimeout;
    document.getElementById('sessionTimeoutMinutes').value = settings.sessionTimeoutMinutes;
    document.getElementById('maxLoginAttempts').value = settings.maxLoginAttempts;
}

function loadBackupSettings() {
    const settings = {
        autoBackup: localStorage.getItem('autoBackup') === 'true',
        backupFrequency: localStorage.getItem('backupFrequency') || 'daily',
        backupRetention: localStorage.getItem('backupRetention') || '30',
        backupLocation: localStorage.getItem('backupLocation') || '/backups/',
        lastBackup: localStorage.getItem('lastBackup') || 'Never'
    };
    
    document.getElementById('autoBackup').checked = settings.autoBackup;
    document.getElementById('backupFrequency').value = settings.backupFrequency;
    document.getElementById('backupRetention').value = settings.backupRetention;
    document.getElementById('backupLocation').value = settings.backupLocation;
    document.getElementById('lastBackup').textContent = settings.lastBackup;
}

async function loadSystemInfo() {
    try {
        // Mock system information
        const systemInfo = {
            totalRecords: Math.floor(Math.random() * 10000) + 5000,
            serverUptime: '15 days, 8 hours',
            memoryUsage: Math.floor(Math.random() * 500) + 200 + ' MB'
        };
        
        document.getElementById('totalRecords').textContent = systemInfo.totalRecords;
        document.getElementById('serverUptime').textContent = systemInfo.serverUptime;
        document.getElementById('memoryUsage').textContent = systemInfo.memoryUsage;
    } catch (error) {
        console.error('Error loading system info:', error);
    }
}

function showTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.settings-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName + '-tab');
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

async function handleSaveAllSettings() {
    try {
        AppUtils.showLoading(true);
        
        // Save all settings
        await saveGeneralSettings();
        await saveAttendanceSettings();
        await saveNotificationSettings();
        await saveSecuritySettings();
        await saveBackupSettings();
        
        AppUtils.showToast('All settings saved successfully', 'success');
    } catch (error) {
        console.error('Error saving settings:', error);
        AppUtils.showToast('Failed to save settings', 'error');
    } finally {
        AppUtils.showLoading(false);
    }
}

async function saveGeneralSettings() {
    const settings = {
        companyName: document.getElementById('companyName').value,
        companyEmail: document.getElementById('companyEmail').value,
        timezone: document.getElementById('timezone').value,
        dateFormat: document.getElementById('dateFormat').value,
        companyAddress: document.getElementById('companyAddress').value
    };
    
    // Validate email
    if (!AppUtils.validateEmail(settings.companyEmail)) {
        throw new Error('Please enter a valid company email address');
    }
    
    // Save to localStorage
    Object.keys(settings).forEach(key => {
        localStorage.setItem(key, settings[key]);
    });
}

async function saveAttendanceSettings() {
    const settings = {
        workStartTime: document.getElementById('workStartTime').value,
        workEndTime: document.getElementById('workEndTime').value,
        lateThreshold: document.getElementById('lateThreshold').value,
        overtimeThreshold: document.getElementById('overtimeThreshold').value,
        breakDuration: document.getElementById('breakDuration').value,
        workingDays: Array.from(document.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
    };
    
    // Validate times
    const startTime = new Date('2000-01-01T' + settings.workStartTime);
    const endTime = new Date('2000-01-01T' + settings.workEndTime);
    
    if (startTime >= endTime) {
        throw new Error('Work end time must be after work start time');
    }
    
    // Save to localStorage
    Object.keys(settings).forEach(key => {
        localStorage.setItem(key, JSON.stringify(settings[key]));
    });
}

async function saveNotificationSettings() {
    const settings = {
        emailNotifications: document.getElementById('emailNotifications').checked,
        lateArrivalAlert: document.getElementById('lateArrivalAlert').checked,
        absentAlert: document.getElementById('absentAlert').checked,
        overtimeAlert: document.getElementById('overtimeAlert').checked,
        notificationEmail: document.getElementById('notificationEmail').value
    };
    
    // Validate email
    if (settings.emailNotifications && !AppUtils.validateEmail(settings.notificationEmail)) {
        throw new Error('Please enter a valid notification email address');
    }
    
    // Save to localStorage
    Object.keys(settings).forEach(key => {
        localStorage.setItem(key, settings[key]);
    });
}

async function saveSecuritySettings() {
    const settings = {
        requireStrongPassword: document.getElementById('requireStrongPassword').checked,
        enableTwoFactor: document.getElementById('enableTwoFactor').checked,
        sessionTimeout: document.getElementById('sessionTimeout').checked,
        sessionTimeoutMinutes: document.getElementById('sessionTimeoutMinutes').value,
        maxLoginAttempts: document.getElementById('maxLoginAttempts').value
    };
    
    // Validate numeric values
    if (settings.sessionTimeoutMinutes < 5 || settings.sessionTimeoutMinutes > 480) {
        throw new Error('Session timeout must be between 5 and 480 minutes');
    }
    
    if (settings.maxLoginAttempts < 3 || settings.maxLoginAttempts > 10) {
        throw new Error('Max login attempts must be between 3 and 10');
    }
    
    // Save to localStorage
    Object.keys(settings).forEach(key => {
        localStorage.setItem(key, settings[key]);
    });
}

async function saveBackupSettings() {
    const settings = {
        autoBackup: document.getElementById('autoBackup').checked,
        backupFrequency: document.getElementById('backupFrequency').value,
        backupRetention: document.getElementById('backupRetention').value,
        backupLocation: document.getElementById('backupLocation').value
    };
    
    // Validate retention days
    if (settings.backupRetention < 7 || settings.backupRetention > 365) {
        throw new Error('Backup retention must be between 7 and 365 days');
    }
    
    // Save to localStorage
    Object.keys(settings).forEach(key => {
        localStorage.setItem(key, settings[key]);
    });
}

async function handleCreateBackup() {
    try {
        AppUtils.showLoading(true);
        AppUtils.showToast('Creating backup...', 'info');
        
        // Simulate backup creation
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        const backupTime = new Date().toLocaleString();
        localStorage.setItem('lastBackup', backupTime);
        document.getElementById('lastBackup').textContent = backupTime;
        
        AppUtils.showToast('Backup created successfully', 'success');
    } catch (error) {
        console.error('Error creating backup:', error);
        AppUtils.showToast('Failed to create backup', 'error');
    } finally {
        AppUtils.showLoading(false);
    }
}

async function handleRestoreBackup() {
    try {
        if (!confirm('Are you sure you want to restore from backup? This will overwrite current data.')) {
            return;
        }
        
        AppUtils.showLoading(true);
        AppUtils.showToast('Restoring from backup...', 'info');
        
        // Simulate backup restoration
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        AppUtils.showToast('Backup restored successfully', 'success');
    } catch (error) {
        console.error('Error restoring backup:', error);
        AppUtils.showToast('Failed to restore backup', 'error');
    } finally {
        AppUtils.showLoading(false);
    }
}

// Reset settings to defaults
function resetToDefaults() {
    if (confirm('Are you sure you want to reset all settings to default values? This action cannot be undone.')) {
        localStorage.clear();
        loadSettingsData();
        AppUtils.showToast('Settings reset to defaults', 'success');
    }
}

// Export settings
function exportSettings() {
    const settings = {
        general: {
            companyName: document.getElementById('companyName').value,
            companyEmail: document.getElementById('companyEmail').value,
            timezone: document.getElementById('timezone').value,
            dateFormat: document.getElementById('dateFormat').value,
            companyAddress: document.getElementById('companyAddress').value
        },
        attendance: {
            workStartTime: document.getElementById('workStartTime').value,
            workEndTime: document.getElementById('workEndTime').value,
            lateThreshold: document.getElementById('lateThreshold').value,
            overtimeThreshold: document.getElementById('overtimeThreshold').value,
            breakDuration: document.getElementById('breakDuration').value
        },
        notifications: {
            emailNotifications: document.getElementById('emailNotifications').checked,
            lateArrivalAlert: document.getElementById('lateArrivalAlert').checked,
            absentAlert: document.getElementById('absentAlert').checked,
            overtimeAlert: document.getElementById('overtimeAlert').checked,
            notificationEmail: document.getElementById('notificationEmail').value
        }
    };
    
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'attendance-settings.json';
    link.click();
    
    AppUtils.showToast('Settings exported successfully', 'success');
}
