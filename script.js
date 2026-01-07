// Data Storage
let employees = JSON.parse(localStorage.getItem('employees')) || [];
let departments = JSON.parse(localStorage.getItem('departments')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || [];
let leaves = JSON.parse(localStorage.getItem('leaves')) || [];

// Initialize sample data if empty
function initializeSampleData() {
    if (departments.length === 0) {
        departments = [
            { id: 1, name: 'Human Resources', description: 'Manages employee relations and recruitment' },
            { id: 2, name: 'Information Technology', description: 'Handles technical infrastructure and support' },
            { id: 3, name: 'Finance', description: 'Manages financial operations and accounting' },
            { id: 4, name: 'Marketing', description: 'Promotes company products and services' },
            { id: 5, name: 'Sales', description: 'Manages customer relationships and sales' }
        ];
        localStorage.setItem('departments', JSON.stringify(departments));
    }

    if (employees.length === 0) {
        employees = [
            {
                id: 1,
                name: 'John Doe',
                email: 'john.doe@company.com',
                phone: '+1 234-567-8900',
                department: 'Information Technology',
                position: 'Software Developer',
                joinDate: '2023-01-15',
                salary: 75000
            },
            {
                id: 2,
                name: 'Jane Smith',
                email: 'jane.smith@company.com',
                phone: '+1 234-567-8901',
                department: 'Human Resources',
                position: 'HR Manager',
                joinDate: '2022-06-01',
                salary: 85000
            },
            {
                id: 3,
                name: 'Bob Johnson',
                email: 'bob.johnson@company.com',
                phone: '+1 234-567-8902',
                department: 'Finance',
                position: 'Financial Analyst',
                joinDate: '2023-03-20',
                salary: 70000
            }
        ];
        localStorage.setItem('employees', JSON.stringify(employees));
    }

    updateDepartmentFilter();
    updateAttendanceDepartmentFilter();
    updateEmployeeSelects();
}

// Utility Functions
function generateId(array) {
    return array.length > 0 ? Math.max(...array.map(item => item.id)) + 1 : 1;
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function calculateDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
}

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = item.getAttribute('data-section');

            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Update active section
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(targetSection).classList.add('active');

            // Update page title
            document.getElementById('pageTitle').textContent = item.textContent.trim();

            // Close sidebar on mobile
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }

            // Refresh current section
            refreshCurrentSection(targetSection);
        });
    });

    // Menu toggle for mobile
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && 
            !sidebar.contains(e.target) && 
            !menuToggle.contains(e.target) &&
            sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    });
}

function refreshCurrentSection(section) {
    switch(section) {
        case 'dashboard':
            updateDashboard();
            break;
        case 'employees':
            renderEmployees();
            break;
        case 'departments':
            renderDepartments();
            break;
        case 'attendance':
            renderAttendance();
            break;
        case 'leaves':
            renderLeaves();
            break;
    }
}

// Dashboard
function updateDashboard() {
    document.getElementById('totalEmployees').textContent = employees.length;
    document.getElementById('totalDepartments').textContent = departments.length;

    // Calculate today's present employees
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendance.filter(a => a.date === today && a.status === 'Present');
    document.getElementById('todayPresent').textContent = todayAttendance.length;

    // Calculate pending leaves
    const pendingLeaves = leaves.filter(l => l.status === 'Pending');
    document.getElementById('pendingLeaves').textContent = pendingLeaves.length;

    // Show recent employees
    renderRecentEmployees();
}

function renderRecentEmployees() {
    const container = document.getElementById('recentEmployees');
    const recent = employees.slice(-6).reverse();

    if (recent.length === 0) {
        container.innerHTML = '<p>No employees found.</p>';
        return;
    }

    container.innerHTML = recent.map(emp => `
        <div class="employee-card">
            <h4>${emp.name}</h4>
            <p><i class="fas fa-envelope"></i> ${emp.email}</p>
            <p><i class="fas fa-briefcase"></i> ${emp.position}</p>
            <p><i class="fas fa-building"></i> ${emp.department}</p>
        </div>
    `).join('');
}

// Employees
function renderEmployees() {
    const tbody = document.getElementById('employeesTableBody');
    let filteredEmployees = [...employees];

    // Apply filters
    const departmentFilter = document.getElementById('departmentFilter').value;
    if (departmentFilter) {
        filteredEmployees = filteredEmployees.filter(emp => emp.department === departmentFilter);
    }

    const searchQuery = document.getElementById('employeeSearch').value.toLowerCase();
    if (searchQuery) {
        filteredEmployees = filteredEmployees.filter(emp =>
            emp.name.toLowerCase().includes(searchQuery) ||
            emp.email.toLowerCase().includes(searchQuery) ||
            emp.position.toLowerCase().includes(searchQuery)
        );
    }

    if (filteredEmployees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No employees found.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredEmployees.map(emp => `
        <tr>
            <td>${emp.id}</td>
            <td>${emp.name}</td>
            <td>${emp.email}</td>
            <td>${emp.department}</td>
            <td>${emp.position}</td>
            <td>${emp.phone}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-primary btn-sm btn-icon" onclick="editEmployee(${emp.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm btn-icon" onclick="deleteEmployee(${emp.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function initEmployeeManagement() {
    const modal = document.getElementById('employeeModal');
    const form = document.getElementById('employeeForm');
    const addBtn = document.getElementById('addEmployeeBtn');
    const closeBtn = document.getElementById('closeEmployeeModal');
    const cancelBtn = document.getElementById('cancelEmployeeBtn');

    addBtn.addEventListener('click', () => {
        document.getElementById('employeeModalTitle').textContent = 'Add Employee';
        form.reset();
        document.getElementById('employeeId').value = '';
        updateDepartmentSelect('employeeDepartment');
        modal.classList.add('active');
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveEmployee();
    });

    // Filter events
    document.getElementById('departmentFilter').addEventListener('change', renderEmployees);
    document.getElementById('employeeSearch').addEventListener('input', renderEmployees);
}

function updateDepartmentSelect(selectId) {
    const select = document.getElementById(selectId);
    select.innerHTML = '<option value="">Select Department</option>' +
        departments.map(dept => `<option value="${dept.name}">${dept.name}</option>`).join('');
}

function updateDepartmentFilter() {
    const select = document.getElementById('departmentFilter');
    select.innerHTML = '<option value="">All Departments</option>' +
        departments.map(dept => `<option value="${dept.name}">${dept.name}</option>`).join('');
}

function updateAttendanceDepartmentFilter() {
    const select = document.getElementById('attendanceDepartmentFilter');
    select.innerHTML = '<option value="">All Departments</option>' +
        departments.map(dept => `<option value="${dept.name}">${dept.name}</option>`).join('');
}

function updateEmployeeSelects() {
    const selects = ['attendanceEmployee', 'leaveEmployee'];
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Employee</option>' +
                employees.map(emp => `<option value="${emp.id}">${emp.name} (${emp.department})</option>`).join('');
        }
    });
}

function saveEmployee() {
    const id = document.getElementById('employeeId').value;
    const employeeData = {
        name: document.getElementById('employeeName').value,
        email: document.getElementById('employeeEmail').value,
        phone: document.getElementById('employeePhone').value,
        department: document.getElementById('employeeDepartment').value,
        position: document.getElementById('employeePosition').value,
        joinDate: document.getElementById('employeeJoinDate').value,
        salary: parseFloat(document.getElementById('employeeSalary').value) || 0
    };

    if (id) {
        // Update existing
        const index = employees.findIndex(emp => emp.id == id);
        employees[index] = { ...employees[index], ...employeeData };
    } else {
        // Add new
        employeeData.id = generateId(employees);
        employees.push(employeeData);
    }

    localStorage.setItem('employees', JSON.stringify(employees));
    document.getElementById('employeeModal').classList.remove('active');
    renderEmployees();
    updateDashboard();
    updateEmployeeSelects();
}

function editEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    if (!employee) return;

    document.getElementById('employeeModalTitle').textContent = 'Edit Employee';
    document.getElementById('employeeId').value = employee.id;
    document.getElementById('employeeName').value = employee.name;
    document.getElementById('employeeEmail').value = employee.email;
    document.getElementById('employeePhone').value = employee.phone;
    document.getElementById('employeeDepartment').value = employee.department;
    document.getElementById('employeePosition').value = employee.position;
    document.getElementById('employeeJoinDate').value = employee.joinDate || '';
    document.getElementById('employeeSalary').value = employee.salary || '';

    updateDepartmentSelect('employeeDepartment');
    document.getElementById('employeeModal').classList.add('active');
}

function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        employees = employees.filter(emp => emp.id !== id);
        localStorage.setItem('employees', JSON.stringify(employees));
        renderEmployees();
        updateDashboard();
        updateEmployeeSelects();
    }
}

// Departments
function renderDepartments() {
    const container = document.getElementById('departmentsGrid');

    if (departments.length === 0) {
        container.innerHTML = '<p>No departments found. Add your first department!</p>';
        return;
    }

    container.innerHTML = departments.map(dept => {
        const empCount = employees.filter(emp => emp.department === dept.name).length;
        return `
            <div class="department-card">
                <div class="department-card-header">
                    <h3>${dept.name}</h3>
                    <div class="department-actions">
                        <button class="btn btn-primary btn-sm btn-icon" onclick="editDepartment(${dept.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteDepartment(${dept.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <p>${dept.description || 'No description provided.'}</p>
                <div class="department-stats">
                    <span><i class="fas fa-users"></i> ${empCount} Employee${empCount !== 1 ? 's' : ''}</span>
                </div>
            </div>
        `;
    }).join('');
}

function initDepartmentManagement() {
    const modal = document.getElementById('departmentModal');
    const form = document.getElementById('departmentForm');
    const addBtn = document.getElementById('addDepartmentBtn');
    const closeBtn = document.getElementById('closeDepartmentModal');
    const cancelBtn = document.getElementById('cancelDepartmentBtn');

    addBtn.addEventListener('click', () => {
        document.getElementById('departmentModalTitle').textContent = 'Add Department';
        form.reset();
        document.getElementById('departmentId').value = '';
        modal.classList.add('active');
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveDepartment();
    });
}

function saveDepartment() {
    const id = document.getElementById('departmentId').value;
    const departmentData = {
        name: document.getElementById('departmentName').value,
        description: document.getElementById('departmentDescription').value
    };

    if (id) {
        const index = departments.findIndex(dept => dept.id == id);
        departments[index] = { ...departments[index], ...departmentData };
    } else {
        departmentData.id = generateId(departments);
        departments.push(departmentData);
    }

    localStorage.setItem('departments', JSON.stringify(departments));
    document.getElementById('departmentModal').classList.remove('active');
    renderDepartments();
    updateDashboard();
    updateDepartmentFilter();
    updateAttendanceDepartmentFilter();
    updateDepartmentSelect('employeeDepartment');
}

function editDepartment(id) {
    const department = departments.find(dept => dept.id === id);
    if (!department) return;

    document.getElementById('departmentModalTitle').textContent = 'Edit Department';
    document.getElementById('departmentId').value = department.id;
    document.getElementById('departmentName').value = department.name;
    document.getElementById('departmentDescription').value = department.description || '';
    document.getElementById('departmentModal').classList.add('active');
}

function deleteDepartment(id) {
    const department = departments.find(dept => dept.id === id);
    if (!department) return;

    const empCount = employees.filter(emp => emp.department === department.name).length;
    if (empCount > 0) {
        alert(`Cannot delete department. There are ${empCount} employee(s) in this department.`);
        return;
    }

    if (confirm('Are you sure you want to delete this department?')) {
        departments = departments.filter(dept => dept.id !== id);
        localStorage.setItem('departments', JSON.stringify(departments));
        renderDepartments();
        updateDashboard();
        updateDepartmentFilter();
        updateAttendanceDepartmentFilter();
        updateDepartmentSelect('employeeDepartment');
    }
}

// Attendance
function renderAttendance() {
    const tbody = document.getElementById('attendanceTableBody');
    let filteredAttendance = [...attendance];

    // Apply filters
    const dateFilter = document.getElementById('attendanceDate').value;
    if (dateFilter) {
        filteredAttendance = filteredAttendance.filter(a => a.date === dateFilter);
    }

    const deptFilter = document.getElementById('attendanceDepartmentFilter').value;
    if (deptFilter) {
        filteredAttendance = filteredAttendance.filter(a => {
            const emp = employees.find(e => e.id == a.employeeId);
            return emp && emp.department === deptFilter;
        });
    }

    // Sort by date (newest first)
    filteredAttendance.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filteredAttendance.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No attendance records found.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredAttendance.map(record => {
        const emp = employees.find(e => e.id == record.employeeId);
        if (!emp) return '';

        const statusClass = {
            'Present': 'badge-success',
            'Absent': 'badge-danger',
            'Late': 'badge-warning',
            'Half Day': 'badge-info'
        }[record.status] || 'badge-info';

        return `
            <tr>
                <td>${record.employeeId}</td>
                <td>${emp.name}</td>
                <td>${emp.department}</td>
                <td>${formatDate(record.date)}</td>
                <td><span class="badge ${statusClass}">${record.status}</span></td>
                <td>${record.checkIn || '-'}</td>
                <td>${record.checkOut || '-'}</td>
            </tr>
        `;
    }).join('');
}

function initAttendanceManagement() {
    const modal = document.getElementById('attendanceModal');
    const form = document.getElementById('attendanceForm');
    const addBtn = document.getElementById('markAttendanceBtn');
    const closeBtn = document.getElementById('closeAttendanceModal');
    const cancelBtn = document.getElementById('cancelAttendanceBtn');

    // Set today's date as default
    document.getElementById('attendanceDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('attendanceFormDate').value = new Date().toISOString().split('T')[0];

    addBtn.addEventListener('click', () => {
        form.reset();
        document.getElementById('attendanceFormDate').value = new Date().toISOString().split('T')[0];
        updateEmployeeSelects();
        modal.classList.add('active');
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveAttendance();
    });

    // Filter events
    document.getElementById('attendanceDate').addEventListener('change', renderAttendance);
    document.getElementById('attendanceDepartmentFilter').addEventListener('change', renderAttendance);
}

function saveAttendance() {
    const attendanceData = {
        employeeId: parseInt(document.getElementById('attendanceEmployee').value),
        date: document.getElementById('attendanceFormDate').value,
        status: document.getElementById('attendanceStatus').value,
        checkIn: document.getElementById('checkInTime').value || null,
        checkOut: document.getElementById('checkOutTime').value || null
    };

    // Check if record already exists for this employee and date
    const existingIndex = attendance.findIndex(a =>
        a.employeeId === attendanceData.employeeId && a.date === attendanceData.date
    );

    if (existingIndex >= 0) {
        attendance[existingIndex] = { ...attendance[existingIndex], ...attendanceData };
    } else {
        attendanceData.id = generateId(attendance);
        attendance.push(attendanceData);
    }

    localStorage.setItem('attendance', JSON.stringify(attendance));
    document.getElementById('attendanceModal').classList.remove('active');
    renderAttendance();
    updateDashboard();
}

// Leaves
function renderLeaves() {
    const tbody = document.getElementById('leavesTableBody');
    const sortedLeaves = [...leaves].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

    if (sortedLeaves.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px;">No leave records found.</td></tr>';
        return;
    }

    tbody.innerHTML = sortedLeaves.map(leave => {
        const emp = employees.find(e => e.id == leave.employeeId);
        if (!emp) return '';

        const days = calculateDays(leave.startDate, leave.endDate);
        const statusClass = {
            'Pending': 'badge-pending',
            'Approved': 'badge-approved',
            'Rejected': 'badge-rejected'
        }[leave.status] || 'badge-pending';

        return `
            <tr>
                <td>${leave.employeeId}</td>
                <td>${emp.name}</td>
                <td>${emp.department}</td>
                <td>${leave.type}</td>
                <td>${formatDate(leave.startDate)}</td>
                <td>${formatDate(leave.endDate)}</td>
                <td>${days} day${days !== 1 ? 's' : ''}</td>
                <td><span class="badge ${statusClass}">${leave.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm btn-icon" onclick="editLeave(${leave.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteLeave(${leave.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function initLeaveManagement() {
    const modal = document.getElementById('leaveModal');
    const form = document.getElementById('leaveForm');
    const addBtn = document.getElementById('applyLeaveBtn');
    const closeBtn = document.getElementById('closeLeaveModal');
    const cancelBtn = document.getElementById('cancelLeaveBtn');

    addBtn.addEventListener('click', () => {
        form.reset();
        document.getElementById('leaveId').value = '';
        document.getElementById('leaveStatus').value = 'Pending';
        updateEmployeeSelects();
        modal.classList.add('active');
    });

    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveLeave();
    });
}

function saveLeave() {
    const id = document.getElementById('leaveId').value;
    const leaveData = {
        employeeId: parseInt(document.getElementById('leaveEmployee').value),
        type: document.getElementById('leaveType').value,
        startDate: document.getElementById('leaveStartDate').value,
        endDate: document.getElementById('leaveEndDate').value,
        reason: document.getElementById('leaveReason').value,
        status: document.getElementById('leaveStatus').value
    };

    if (id) {
        const index = leaves.findIndex(l => l.id == id);
        leaves[index] = { ...leaves[index], ...leaveData };
    } else {
        leaveData.id = generateId(leaves);
        leaves.push(leaveData);
    }

    localStorage.setItem('leaves', JSON.stringify(leaves));
    document.getElementById('leaveModal').classList.remove('active');
    renderLeaves();
    updateDashboard();
}

function editLeave(id) {
    const leave = leaves.find(l => l.id === id);
    if (!leave) return;

    document.getElementById('leaveId').value = leave.id;
    document.getElementById('leaveEmployee').value = leave.employeeId;
    document.getElementById('leaveType').value = leave.type;
    document.getElementById('leaveStartDate').value = leave.startDate;
    document.getElementById('leaveEndDate').value = leave.endDate;
    document.getElementById('leaveReason').value = leave.reason || '';
    document.getElementById('leaveStatus').value = leave.status;

    updateEmployeeSelects();
    document.getElementById('leaveModal').classList.add('active');
}

function deleteLeave(id) {
    if (confirm('Are you sure you want to delete this leave record?')) {
        leaves = leaves.filter(l => l.id !== id);
        localStorage.setItem('leaves', JSON.stringify(leaves));
        renderLeaves();
        updateDashboard();
    }
}

// Global Search
function initGlobalSearch() {
    const searchInput = document.getElementById('globalSearch');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (!query) return;

        // Simple search - you can enhance this
        const currentSection = document.querySelector('.content-section.active').id;
        
        if (currentSection === 'employees') {
            document.getElementById('employeeSearch').value = query;
            renderEmployees();
        }
    });
}

// Modal close on outside click
function initModalClose() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// Initialize everything
function init() {
    initializeSampleData();
    initNavigation();
    initEmployeeManagement();
    initDepartmentManagement();
    initAttendanceManagement();
    initLeaveManagement();
    initGlobalSearch();
    initModalClose();
    
    // Initial render
    updateDashboard();
    renderEmployees();
    renderDepartments();
    renderAttendance();
    renderLeaves();
}

// Start the application
document.addEventListener('DOMContentLoaded', init);

