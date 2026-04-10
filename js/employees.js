// =====================================================
// Employees Module - CRUD with role assignment
// Demonstrates: GROUP BY, Stored Procedures, LEFT JOIN
// =====================================================

async function loadEmployees() {
    document.getElementById('pageContent').innerHTML = `
        <div class="action-bar">
            <input type="text" class="search-box" placeholder="🔍 Search employees..." id="employeeSearch">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button class="btn btn-success" onclick="showRoleDistribution()" data-tooltip="DBMS: GROUP BY with COUNT, AVG">📊 Role Distribution</button>
                <button class="btn btn-primary" onclick="showAddEmployeeModal()">+ Add Employee</button>
            </div>
        </div>
        
        <div class="table-container">
            <div class="table-header">
                <h3>👥 All Employees</h3>
                <span class="concept-badge">CRUD Operations</span>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Contact</th>
                        <th>Hourly Rate</th>
                        <th>Hire Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="employeesTableBody">
                    <tr><td colspan="7" class="loading">Loading employees...</td></tr>
                </tbody>
            </table>
        </div>
    `;
    
    await fetchEmployees();
    
    document.getElementById('employeeSearch').addEventListener('input', (e) => {
        filterTable('employeesTableBody', e.target.value);
    });
}

async function fetchEmployees() {
    const tbody = document.getElementById('employeesTableBody');
    
    try {
        const employees = await apiCall('/employees');
        
        if (employees && Array.isArray(employees) && employees.length > 0) {
            tbody.innerHTML = employees.map(e => `
                <tr>
                    <td><strong>#${e.emp_id}</strong></td>
                    <td><strong>${e.name}</strong></td>
                    <td><span class="badge badge-info">${e.role || 'N/A'}</span></td>
                    <td>${e.contact || 'N/A'}</td>
                    <td>₹${Number(e.hourly_rate || 0).toLocaleString()}/hr</td>
                    <td>${formatDate(e.hire_date)}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="showEditEmployeeModal(${e.emp_id}, '${encodeURIComponent(JSON.stringify(e))}')">✏️</button>
                        <button class="btn btn-primary btn-sm" onclick="assignToProject(${e.emp_id}, '${e.name}')" data-tooltip="Uses stored procedure sp_assign_employee">📋 Assign</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteEmployee(${e.emp_id}, '${e.name}')">🗑️</button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No employees found</td></tr>';
        }
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-muted">Error loading employees</td></tr>';
    }
}

function showAddEmployeeModal() {
    const formHTML = `
        <form id="addEmployeeForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Full Name *</label>
                    <input type="text" name="name" placeholder="Enter full name" required>
                </div>
                <div class="form-group">
                    <label>Role *</label>
                    <select name="role" required>
                        <option value="">Select Role</option>
                        <option value="Engineer">Engineer</option>
                        <option value="Architect">Architect</option>
                        <option value="Supervisor">Supervisor</option>
                        <option value="Worker">Worker</option>
                        <option value="Manager">Manager</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Contact Number *</label>
                    <input type="tel" name="contact" pattern="[0-9]{10}" placeholder="10-digit phone" required>
                </div>
                <div class="form-group">
                    <label>Hourly Rate (₹) *</label>
                    <input type="number" name="hourly_rate" min="1" step="10" placeholder="e.g., 500" required>
                </div>
            </div>
            <p class="text-muted" style="font-size: 12px; margin-top: 8px;">
                💡 <strong>Constraint:</strong> UNIQUE on contact, CHECK on hourly_rate > 0
            </p>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">💾 Add Employee</button>
            </div>
        </form>
    `;
    
    showModal('Add New Employee', formHTML);
    
    document.getElementById('addEmployeeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        const result = await apiCall('/employees', 'POST', data);
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Employee added successfully!', 'success');
            closeModal();
            fetchEmployees();
        }
    });
}

function showEditEmployeeModal(id, encodedData) {
    const e = JSON.parse(decodeURIComponent(encodedData));
    
    const formHTML = `
        <form id="editEmployeeForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Full Name *</label>
                    <input type="text" name="name" value="${e.name}" required>
                </div>
                <div class="form-group">
                    <label>Role *</label>
                    <select name="role" required>
                        ${['Engineer','Architect','Supervisor','Worker','Manager'].map(r => 
                            `<option value="${r}" ${e.role === r ? 'selected' : ''}>${r}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Contact Number *</label>
                    <input type="tel" name="contact" value="${e.contact || ''}" pattern="[0-9]{10}" required>
                </div>
                <div class="form-group">
                    <label>Hourly Rate (₹) *</label>
                    <input type="number" name="hourly_rate" value="${e.hourly_rate}" min="1" step="10" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">💾 Update Employee</button>
            </div>
        </form>
    `;
    
    showModal(`Edit Employee #${id}`, formHTML);
    
    document.getElementById('editEmployeeForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const formData = new FormData(ev.target);
        const data = Object.fromEntries(formData.entries());
        
        const result = await apiCall(`/employees/${id}`, 'PUT', data);
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Employee updated!', 'success');
            closeModal();
            fetchEmployees();
        }
    });
}

async function deleteEmployee(id, name) {
    if (confirm(`Delete employee "${name}"?\n\nCASCADE will remove:\n• Project assignments\n• Attendance records\n• Payroll records`)) {
        const result = await apiCall(`/employees/${id}`, 'DELETE');
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast(`${name} deleted. CASCADE removed related records.`, 'warning');
            fetchEmployees();
        }
    }
}

async function assignToProject(empId, empName) {
    try {
        const projects = await apiCall('/projects');
        const activeProjects = projects.filter(p => p.status !== 'Completed');
        
        const formHTML = `
            <form id="assignForm">
                <p class="text-muted mb-4">Assigning: <strong>${empName}</strong> (ID: ${empId})</p>
                <div class="form-group">
                    <label>Select Project *</label>
                    <select name="project_id" required>
                        <option value="">Select Project</option>
                        ${activeProjects.map(p => `<option value="${p.project_id}">${p.project_name} (${p.status})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Role in Project *</label>
                    <input type="text" name="role_in_project" placeholder="e.g., Site Engineer, Safety Supervisor" required>
                </div>
                <p class="text-muted" style="font-size: 12px;">
                    💡 <strong>Stored Procedure:</strong> sp_assign_employee validates project status and prevents duplicates
                </p>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                    <button type="submit" class="btn btn-primary">📋 Assign</button>
                </div>
            </form>
        `;
        
        showModal('Assign to Project', formHTML);
        
        document.getElementById('assignForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            data.emp_id = empId;
            
            const result = await apiCall('/projects/assign', 'POST', data);
            if (result.error) {
                showToast(result.error, 'error');
            } else {
                showToast(result.message || 'Employee assigned!', 'success');
                closeModal();
            }
        });
    } catch (err) {
        showToast('Error loading projects', 'error');
    }
}

function showRoleDistribution() {
    const content = `
        <div class="concept-card">
            <div class="concept-title">👥 Role Distribution <span class="concept-badge">GROUP BY + COUNT + AVG</span></div>
            <div class="concept-desc">
                <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;">SELECT role, COUNT(*), AVG(hourly_rate) FROM Employee GROUP BY role</code>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Role</th>
                        <th>Count</th>
                        <th>Avg Hourly Rate</th>
                        <th>Daily Cost (8hrs)</th>
                    </tr>
                </thead>
                <tbody id="roleDistributionBody">
                    <tr><td colspan="4" class="loading">Loading...</td></tr>
                </tbody>
            </table>
        </div>
    `;
    
    showModal('Employee Role Distribution', content);
    loadRoleDistribution();
}

async function loadRoleDistribution() {
    try {
        const data = await apiCall('/employees/role-distribution');
        const tbody = document.getElementById('roleDistributionBody');
        if (!tbody) return;
        
        if (data && Array.isArray(data) && data.length > 0) {
            tbody.innerHTML = data.map(d => `
                <tr>
                    <td><strong>${d.role}</strong></td>
                    <td>${d.emp_count}</td>
                    <td>₹${Number(d.avg_rate).toLocaleString()}/hr</td>
                    <td>₹${Number(d.avg_rate * 8 * d.emp_count).toLocaleString()}</td>
                </tr>
            `).join('');
        }
    } catch (err) {
        console.error('Role distribution error:', err);
    }
}