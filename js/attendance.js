// =====================================================
// Attendance & Payroll Module
// Demonstrates: Triggers (auto-payroll), ON DUPLICATE KEY
// =====================================================

async function loadAttendance() {
    const today = new Date().toISOString().split('T')[0];
    
    document.getElementById('pageContent').innerHTML = `
        <div class="action-bar">
            <div style="display: flex; gap: 12px; align-items: center;">
                <input type="date" id="attendanceDate" value="${today}" class="search-box" style="width: auto;">
                <span class="text-muted" style="font-size: 13px;">Select date to view/mark attendance</span>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="btn btn-success" onclick="showPayrollSummary()" data-tooltip="DBMS: JOIN + GROUP BY + SUM aggregates">💰 Payroll</button>
                <button class="btn btn-primary" onclick="markBulkAttendance()">💾 Save Attendance</button>
            </div>
        </div>
        
        <div class="table-container">
            <div class="table-header">
                <h3>⏰ Daily Attendance Sheet</h3>
                <span class="concept-badge" data-tooltip="ON DUPLICATE KEY UPDATE prevents duplicate entries for same employee+date">UPSERT Pattern</span>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Employee</th>
                        <th>Role</th>
                        <th>Present</th>
                        <th>Hours</th>
                        <th>Overtime</th>
                        <th>Project</th>
                    </tr>
                </thead>
                <tbody id="attendanceTableBody">
                    <tr><td colspan="7" class="loading">Loading employees...</td></tr>
                </tbody>
            </table>
        </div>
        
        <div class="concept-card" style="border-left: 4px solid var(--success);">
            <div class="concept-title">💡 Auto-Payroll Trigger</div>
            <div class="concept-desc">
                When attendance is saved, <strong>trg_calc_payroll</strong> fires automatically:<br>
                <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;">total_pay = (hours_worked × hourly_rate) + (overtime_hours × hourly_rate × 1.5)</code><br><br>
                The trigger uses <strong>ON DUPLICATE KEY UPDATE</strong> to handle re-entries for the same date.
            </div>
        </div>
    `;
    
    await loadAttendanceSheet();
    
    document.getElementById('attendanceDate').addEventListener('change', loadAttendanceSheet);
}

async function loadAttendanceSheet() {
    const date = document.getElementById('attendanceDate').value;
    const tbody = document.getElementById('attendanceTableBody');
    
    try {
        const employees = await apiCall('/employees');
        const projects = await apiCall('/projects');
        const attendance = await apiCall(`/attendance/${date}`);
        
        const attendanceMap = {};
        if (Array.isArray(attendance)) {
            attendance.forEach(a => { attendanceMap[a.emp_id] = a; });
        }
        
        const activeProjects = projects.filter(p => p.status !== 'Completed');
        
        tbody.innerHTML = employees.map(e => {
            const att = attendanceMap[e.emp_id] || {};
            const hasAttendance = !!att.hours_worked;
            
            return `
                <tr>
                    <td><strong>#${e.emp_id}</strong></td>
                    <td><strong>${e.name}</strong></td>
                    <td><span class="badge badge-info">${e.role}</span></td>
                    <td>
                        <input type="checkbox" class="attendance-check" data-emp-id="${e.emp_id}" 
                               ${hasAttendance ? 'checked' : ''} style="width:18px;height:18px;cursor:pointer;">
                    </td>
                    <td>
                        <input type="number" class="hours-input" data-emp-id="${e.emp_id}" 
                               value="${att.hours_worked || 8}" min="0" max="24" step="0.5" 
                               style="width: 80px; padding: 8px; border: 2px solid var(--border); border-radius: 6px; font-family: inherit;">
                    </td>
                    <td>
                        <input type="number" class="overtime-input" data-emp-id="${e.emp_id}" 
                               value="${att.overtime_hours || 0}" min="0" max="12" step="0.5" 
                               style="width: 80px; padding: 8px; border: 2px solid var(--border); border-radius: 6px; font-family: inherit;">
                    </td>
                    <td>
                        <select class="project-select" data-emp-id="${e.emp_id}" style="padding: 8px; border: 2px solid var(--border); border-radius: 6px; font-family: inherit;">
                            ${activeProjects.map(p => 
                                `<option value="${p.project_id}" ${att.project_id == p.project_id ? 'selected' : ''}>${p.project_name}</option>`
                            ).join('')}
                        </select>
                    </td>
                </tr>
            `;
        }).join('');
        
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-muted">Error loading attendance sheet</td></tr>';
    }
}

async function markBulkAttendance() {
    const date = document.getElementById('attendanceDate').value;
    const rows = document.querySelectorAll('#attendanceTableBody tr');
    const attendanceData = [];
    
    rows.forEach(row => {
        const checkbox = row.querySelector('.attendance-check');
        if (checkbox && checkbox.checked) {
            const empId = checkbox.dataset.empId;
            const hoursInput = row.querySelector('.hours-input');
            const overtimeInput = row.querySelector('.overtime-input');
            const projectSelect = row.querySelector('.project-select');
            
            if (hoursInput && projectSelect) {
                attendanceData.push({
                    emp_id: parseInt(empId),
                    project_id: parseInt(projectSelect.value),
                    date: date,
                    hours_worked: parseFloat(hoursInput.value),
                    overtime_hours: parseFloat(overtimeInput?.value || 0)
                });
            }
        }
    });
    
    if (attendanceData.length === 0) {
        showToast('No employees selected for attendance', 'warning');
        return;
    }
    
    let successCount = 0;
    let errors = [];
    
    for (const data of attendanceData) {
        const result = await apiCall('/attendance', 'POST', data);
        if (result.error) {
            errors.push(result.error);
        } else {
            successCount++;
        }
    }
    
    if (successCount > 0) {
        showToast(`✅ Attendance marked for ${successCount} employees! Payroll auto-calculated.`, 'success');
    }
    if (errors.length > 0) {
        showToast(`⚠️ ${errors.length} error(s) occurred`, 'error');
    }
    
    loadAttendanceSheet();
}

async function showPayrollSummary() {
    const content = `
        <div class="concept-card">
            <div class="concept-title">💰 Payroll Summary <span class="concept-badge">TRIGGER + JOIN + GROUP BY</span></div>
            <div class="concept-desc">
                Auto-calculated by <strong>trg_calc_payroll</strong> trigger. Uses JOIN between Payroll and Employee tables.
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Employee</th>
                        <th>Role</th>
                        <th>Rate/hr</th>
                        <th>Days</th>
                        <th>Regular</th>
                        <th>Overtime</th>
                        <th>Total Pay</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody id="payrollBody">
                    <tr><td colspan="8" class="loading">Loading payroll...</td></tr>
                </tbody>
            </table>
        </div>
    `;
    
    showModal('Payroll Summary', content);
    
    try {
        const payroll = await apiCall('/payroll');
        const tbody = document.getElementById('payrollBody');
        
        if (payroll && Array.isArray(payroll) && payroll.length > 0) {
            let totalPay = 0;
            tbody.innerHTML = payroll.map(p => {
                totalPay += parseFloat(p.total_amount || 0);
                return `
                    <tr>
                        <td><strong>${p.name}</strong></td>
                        <td><span class="badge badge-info">${p.role}</span></td>
                        <td>₹${Number(p.hourly_rate || 0).toLocaleString()}</td>
                        <td>${p.days_worked || 0}</td>
                        <td>${p.hours_regular || 0}h</td>
                        <td>${p.hours_overtime || 0}h</td>
                        <td><strong>${formatCurrency(p.total_amount)}</strong></td>
                        <td><span class="badge badge-${p.payment_status === 'Paid' ? 'success' : 'warning'}">${p.payment_status || 'Pending'}</span></td>
                    </tr>
                `;
            }).join('');
            
            tbody.innerHTML += `
                <tr style="background: var(--light-2); font-weight: 700;">
                    <td colspan="6" style="text-align: right;">Total Payroll:</td>
                    <td colspan="2"><strong>${formatCurrency(totalPay)}</strong></td>
                </tr>
            `;
        } else {
            tbody.innerHTML = '<tr><td colspan="8" class="text-muted text-center">No payroll data. Mark attendance to auto-generate.</td></tr>';
        }
    } catch (err) {
        document.getElementById('payrollBody').innerHTML = '<tr><td colspan="8" class="text-muted">Error loading payroll</td></tr>';
    }
}