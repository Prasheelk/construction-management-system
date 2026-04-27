// =====================================================
// Attendance & Payroll Module (FIXED + ENHANCED)
// Demonstrates: Triggers, ON DUPLICATE KEY, UDFs,
//   NOT EXISTS, CTE, Audit Trail
// =====================================================

async function loadAttendance() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pageContent').innerHTML = `
        <div class="attendance-tabs">
            <button class="att-tab active" onclick="switchAttTab('daily', this)">📋 Daily Attendance</button>
            <button class="att-tab" onclick="switchAttTab('summary', this)">📊 Summary</button>
            <button class="att-tab" onclick="switchAttTab('history', this)">📅 History</button>
            <button class="att-tab" onclick="switchAttTab('payroll', this)">💰 Payroll</button>
        </div>
        <div id="attTabContent"></div>
    `;
    switchAttTab('daily');
}

function switchAttTab(tab, btn) {
    document.querySelectorAll('.att-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    else document.querySelector(`.att-tab:first-child`).classList.add('active');
    
    const content = document.getElementById('attTabContent');
    switch(tab) {
        case 'daily': loadDailyAttendance(content); break;
        case 'summary': loadAttendanceSummary(content); break;
        case 'history': loadAttendanceHistory(content); break;
        case 'payroll': loadPayrollTab(content); break;
    }
}

async function loadDailyAttendance(container) {
    const today = new Date().toISOString().split('T')[0];
    container.innerHTML = `
        <div class="action-bar">
            <div style="display:flex;gap:12px;align-items:center;">
                <input type="date" id="attendanceDate" value="${today}" class="search-box" style="width:auto;">
                <select id="attStatusFilter" class="search-box" style="width:auto;">
                    <option value="all">All Statuses</option>
                    <option value="Present" selected>Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Half-Day">Half-Day</option>
                    <option value="Leave">Leave</option>
                </select>
            </div>
            <div style="display:flex;gap:8px;">
                <button class="btn btn-secondary" onclick="showAbsentEmployees()">🚫 Absent List</button>
                <button class="btn btn-primary" onclick="markBulkAttendance()">💾 Save Attendance</button>
            </div>
        </div>
        <div class="table-container">
            <div class="table-header">
                <h3>⏰ Daily Attendance Sheet</h3>
                <div style="display:flex;gap:8px;">
                    <span class="concept-badge" data-tooltip="ON DUPLICATE KEY UPDATE">UPSERT</span>
                    <span class="concept-badge" data-tooltip="AFTER INSERT/UPDATE triggers auto-calc payroll">TRIGGER</span>
                    <span class="concept-badge" data-tooltip="Audit_Log tracks all changes">AUDIT</span>
                </div>
            </div>
            <table class="data-table"><thead><tr>
                <th>ID</th><th>Employee</th><th>Role</th><th>Status</th>
                <th>Hours</th><th>Overtime</th><th>Check In</th><th>Check Out</th>
                <th>Project</th><th>Actions</th>
            </tr></thead>
            <tbody id="attendanceTableBody"><tr><td colspan="10" class="loading">Loading...</td></tr></tbody>
            </table>
        </div>
        <div class="concept-card" style="border-left:4px solid var(--success);margin-top:16px;">
            <div class="concept-title">💡 DBMS Concepts Used Here</div>
            <div class="concept-desc">
                <strong>Trigger:</strong> <code>trg_calc_payroll</code> fires AFTER INSERT → auto payroll<br>
                <strong>Trigger:</strong> <code>trg_recalc_payroll_on_update</code> fires AFTER UPDATE → recalc<br>
                <strong>Trigger:</strong> <code>trg_audit_attendance_*</code> logs INSERT/UPDATE/DELETE to Audit_Log<br>
                <strong>UPSERT:</strong> ON DUPLICATE KEY UPDATE prevents duplicate emp+date entries<br>
                <strong>UDF:</strong> <code>fn_calc_gross_pay(rate, hours, overtime)</code> calculates pay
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
        if (Array.isArray(attendance)) attendance.forEach(a => { attendanceMap[a.emp_id] = a; });
        const activeProjects = projects.filter(p => p.status !== 'Completed');
        
        if (!employees || employees.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-muted">No employees found</td></tr>';
            return;
        }
        
        tbody.innerHTML = employees.map(e => {
            const att = attendanceMap[e.emp_id] || {};
            const hasAtt = !!att.attendance_id;
            const status = att.status || 'Present';
            return `<tr class="${hasAtt ? 'att-marked' : ''}">
                <td><strong>#${e.emp_id}</strong></td>
                <td><strong>${e.name}</strong></td>
                <td><span class="badge badge-info">${e.role}</span></td>
                <td>
                    <select class="att-status-select" data-emp-id="${e.emp_id}" style="padding:6px;border:2px solid var(--border);border-radius:6px;font-family:inherit;">
                        <option value="Present" ${status==='Present'?'selected':''}>✅ Present</option>
                        <option value="Absent" ${status==='Absent'?'selected':''}>❌ Absent</option>
                        <option value="Half-Day" ${status==='Half-Day'?'selected':''}>🌗 Half-Day</option>
                        <option value="Leave" ${status==='Leave'?'selected':''}>🏖️ Leave</option>
                    </select>
                </td>
                <td><input type="number" class="hours-input" data-emp-id="${e.emp_id}" 
                    value="${hasAtt ? att.hours_worked : 8}" min="0" max="24" step="0.5" 
                    style="width:70px;padding:6px;border:2px solid var(--border);border-radius:6px;"></td>
                <td><input type="number" class="overtime-input" data-emp-id="${e.emp_id}" 
                    value="${att.overtime_hours || 0}" min="0" max="12" step="0.5" 
                    style="width:70px;padding:6px;border:2px solid var(--border);border-radius:6px;"></td>
                <td><input type="time" class="checkin-input" data-emp-id="${e.emp_id}" 
                    value="${att.check_in_time || '08:00'}" 
                    style="padding:6px;border:2px solid var(--border);border-radius:6px;"></td>
                <td><input type="time" class="checkout-input" data-emp-id="${e.emp_id}" 
                    value="${att.check_out_time || '17:00'}" 
                    style="padding:6px;border:2px solid var(--border);border-radius:6px;"></td>
                <td><select class="project-select" data-emp-id="${e.emp_id}" style="padding:6px;border:2px solid var(--border);border-radius:6px;font-family:inherit;max-width:150px;">
                    ${activeProjects.map(p => `<option value="${p.project_id}" ${att.project_id == p.project_id ? 'selected' : ''}>${p.project_name}</option>`).join('')}
                </select></td>
                <td>${hasAtt ? `<button class="btn btn-sm" style="background:var(--danger);color:#fff;padding:4px 8px;border-radius:4px;font-size:11px;cursor:pointer;border:none;" onclick="deleteAttendance(${att.attendance_id})">🗑️</button>` : '<span class="text-muted" style="font-size:11px;">New</span>'}</td>
            </tr>`;
        }).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-muted">Error loading attendance sheet</td></tr>';
    }
}

async function markBulkAttendance() {
    const date = document.getElementById('attendanceDate').value;
    const rows = document.querySelectorAll('#attendanceTableBody tr');
    const attendanceData = [];
    rows.forEach(row => {
        const statusSel = row.querySelector('.att-status-select');
        if (!statusSel) return;
        const empId = statusSel.dataset.empId;
        const status = statusSel.value;
        const hours = row.querySelector('.hours-input');
        const overtime = row.querySelector('.overtime-input');
        const checkin = row.querySelector('.checkin-input');
        const checkout = row.querySelector('.checkout-input');
        const project = row.querySelector('.project-select');
        if (hours && project) {
            attendanceData.push({
                emp_id: parseInt(empId), project_id: parseInt(project.value), date,
                status, hours_worked: parseFloat(hours.value),
                overtime_hours: parseFloat(overtime?.value || 0),
                check_in_time: checkin?.value || null, check_out_time: checkout?.value || null
            });
        }
    });
    if (attendanceData.length === 0) { showToast('No data to save', 'warning'); return; }
    let ok = 0, errs = [];
    for (const data of attendanceData) {
        const r = await apiCall('/attendance', 'POST', data);
        if (r.error) errs.push(r.error); else ok++;
    }
    if (ok > 0) showToast(`✅ Attendance saved for ${ok} employees! Payroll auto-calculated.`, 'success');
    if (errs.length > 0) showToast(`⚠️ ${errs.length} error(s)`, 'error');
    loadAttendanceSheet();
}

async function deleteAttendance(id) {
    if (!confirm('Delete this attendance record?')) return;
    const r = await apiCall(`/attendance/${id}`, 'DELETE');
    if (r.error) showToast('Error: ' + r.error, 'error');
    else showToast('🗑️ Attendance record deleted', 'success');
    loadAttendanceSheet();
}

async function showAbsentEmployees() {
    const date = document.getElementById('attendanceDate').value;
    const absent = await apiCall(`/attendance-absent/${date}`);
    let html = '<div style="max-height:400px;overflow-y:auto;">';
    if (absent && Array.isArray(absent) && absent.length > 0) {
        html += '<table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Role</th><th>Dept</th></tr></thead><tbody>';
        absent.forEach(e => {
            html += `<tr><td>#${e.emp_id}</td><td><strong>${e.name}</strong></td>
                <td><span class="badge badge-info">${e.role}</span></td><td>${e.department || '-'}</td></tr>`;
        });
        html += '</tbody></table>';
        html += `<p class="text-muted" style="margin-top:8px;">Query: <code>SELECT ... WHERE NOT EXISTS (SELECT 1 FROM Attendance ...)</code></p>`;
    } else { html += '<p class="text-muted">All employees have attendance on this date!</p>'; }
    html += '</div>';
    showModal(`🚫 Absent Employees — ${date}`, html);
}

async function loadAttendanceSummary(container) {
    container.innerHTML = '<div class="loading" style="padding:32px;text-align:center;">Loading summary...</div>';
    const summary = await apiCall('/attendance-summary');
    if (!summary || !Array.isArray(summary) || summary.length === 0) {
        container.innerHTML = '<p class="text-muted" style="padding:32px;">No attendance data found. Mark attendance first.</p>';
        return;
    }
    container.innerHTML = `
        <div class="stats-grid" style="margin-bottom:20px;">
            <div class="stat-card"><div class="stat-number">${summary.length}</div><div class="stat-label">Total Employees</div></div>
            <div class="stat-card"><div class="stat-number">${summary.reduce((s,e) => s + (e.present_days||0), 0)}</div><div class="stat-label">Total Present Days</div></div>
            <div class="stat-card"><div class="stat-number">${summary.reduce((s,e) => s + parseFloat(e.total_hours||0), 0).toFixed(0)}h</div><div class="stat-label">Total Hours Worked</div></div>
            <div class="stat-card"><div class="stat-number">${(summary.reduce((s,e) => s + parseFloat(e.attendance_pct||0), 0) / summary.length).toFixed(1)}%</div><div class="stat-label">Avg Attendance %</div></div>
        </div>
        <div class="table-container">
            <div class="table-header"><h3>📊 Employee Attendance Summary</h3>
                <span class="concept-badge">VIEW: v_attendance_summary</span></div>
            <table class="data-table"><thead><tr>
                <th>Employee</th><th>Role</th><th>Dept</th><th>Present</th><th>Absent</th>
                <th>Half-Day</th><th>Leave</th><th>Total Hours</th><th>Overtime</th><th>Attendance %</th>
            </tr></thead><tbody>
                ${summary.map(e => `<tr>
                    <td><strong>${e.name}</strong></td>
                    <td><span class="badge badge-info">${e.role}</span></td>
                    <td>${e.department || '-'}</td>
                    <td><span class="badge badge-success">${e.present_days||0}</span></td>
                    <td><span class="badge badge-danger">${e.absent_days||0}</span></td>
                    <td>${e.half_days||0}</td><td>${e.leave_days||0}</td>
                    <td>${e.total_hours||0}h</td><td>${e.total_overtime||0}h</td>
                    <td><div style="display:flex;align-items:center;gap:8px;">
                        <div style="flex:1;height:8px;background:var(--light-2);border-radius:4px;overflow:hidden;">
                            <div style="height:100%;width:${Math.min(e.attendance_pct||0,100)}%;background:${(e.attendance_pct||0)>=80?'var(--success)':(e.attendance_pct||0)>=50?'var(--warning)':'var(--danger)'};border-radius:4px;"></div>
                        </div>
                        <span style="font-weight:600;font-size:13px;">${e.attendance_pct||0}%</span>
                    </div></td>
                </tr>`).join('')}
            </tbody></table>
        </div>
        <div class="concept-card" style="border-left:4px solid var(--info);margin-top:16px;">
            <div class="concept-title">💡 DBMS: VIEW with CASE + IFNULL + NULLIF</div>
            <div class="concept-desc"><code>v_attendance_summary</code> uses COUNT(CASE WHEN ...) for status breakdown, IFNULL for null handling, NULLIF to prevent division by zero.</div>
        </div>`;
}

async function loadAttendanceHistory(container) {
    container.innerHTML = `
        <div class="action-bar"><div style="display:flex;gap:12px;align-items:center;">
            <label style="font-weight:600;">Employee:</label>
            <select id="histEmpSelect" class="search-box" style="width:auto;"><option value="">Loading...</option></select>
        </div></div>
        <div id="historyContent"><p class="text-muted" style="padding:32px;">Select an employee to view history</p></div>`;
    const employees = await apiCall('/employees');
    const sel = document.getElementById('histEmpSelect');
    if (employees && Array.isArray(employees)) {
        sel.innerHTML = employees.map(e => `<option value="${e.emp_id}">${e.name} (${e.role})</option>`).join('');
        sel.addEventListener('change', () => loadEmpHistory(sel.value));
        if (employees.length > 0) loadEmpHistory(employees[0].emp_id);
    }
}

async function loadEmpHistory(empId) {
    const div = document.getElementById('historyContent');
    div.innerHTML = '<div class="loading" style="padding:16px;">Loading...</div>';
    const history = await apiCall(`/attendance-history/${empId}`);
    if (!history || !Array.isArray(history) || history.length === 0) {
        div.innerHTML = '<p class="text-muted" style="padding:16px;">No attendance history found.</p>'; return;
    }
    div.innerHTML = `<div class="table-container"><table class="data-table"><thead><tr>
        <th>Date</th><th>Status</th><th>Project</th><th>Hours</th><th>OT</th><th>Check In</th><th>Check Out</th><th>Remarks</th>
    </tr></thead><tbody>
        ${history.map(h => `<tr>
            <td><strong>${formatDate(h.date)}</strong></td>
            <td><span class="badge badge-${h.status==='Present'?'success':h.status==='Half-Day'?'warning':'danger'}">${h.status}</span></td>
            <td>${h.project_name}</td><td>${h.hours_worked}h</td><td>${h.overtime_hours}h</td>
            <td>${h.check_in_time||'-'}</td><td>${h.check_out_time||'-'}</td><td>${h.remarks||'-'}</td>
        </tr>`).join('')}
    </tbody></table></div>`;
}

async function loadPayrollTab(container) {
    container.innerHTML = '<div class="loading" style="padding:32px;text-align:center;">Loading payroll...</div>';
    const payroll = await apiCall('/payroll');
    if (!payroll || !Array.isArray(payroll) || payroll.length === 0) {
        container.innerHTML = '<p class="text-muted" style="padding:32px;">No payroll data. Mark attendance to auto-generate via trigger.</p>'; return;
    }
    let totalPay = 0;
    container.innerHTML = `
        <div class="table-container">
            <div class="table-header"><h3>💰 Payroll Summary</h3>
                <div><span class="concept-badge">TRIGGER: trg_calc_payroll</span>
                <span class="concept-badge">JOIN + GROUP BY</span></div></div>
            <table class="data-table"><thead><tr>
                <th>Employee</th><th>Role</th><th>Rate/hr</th><th>Days</th>
                <th>Regular Hrs</th><th>OT Hrs</th><th>Total Pay</th><th>Status</th>
            </tr></thead><tbody>
                ${payroll.map(p => {
                    totalPay += parseFloat(p.total_amount || 0);
                    return `<tr>
                        <td><strong>${p.name}</strong></td>
                        <td><span class="badge badge-info">${p.role}</span></td>
                        <td>₹${Number(p.hourly_rate||0).toLocaleString()}</td>
                        <td>${p.days_worked||0}</td>
                        <td>${p.hours_regular||0}h</td><td>${p.hours_overtime||0}h</td>
                        <td><strong>${formatCurrency(p.total_amount)}</strong></td>
                        <td><span class="badge badge-${p.payment_status==='Paid'?'success':'warning'}">${p.payment_status||'Pending'}</span></td>
                    </tr>`;
                }).join('')}
                <tr style="background:var(--light-2);font-weight:700;">
                    <td colspan="6" style="text-align:right;">Total Payroll:</td>
                    <td colspan="2"><strong>${formatCurrency(totalPay)}</strong></td>
                </tr>
            </tbody></table>
        </div>
        <div class="concept-card" style="border-left:4px solid var(--warning);margin-top:16px;">
            <div class="concept-title">💡 Auto-Payroll via Trigger</div>
            <div class="concept-desc">
                <code>trg_calc_payroll</code> fires AFTER INSERT on Attendance:<br>
                <code>gross = (hours × rate) + (overtime × rate × 1.5)</code><br>
                <code>deduction = gross × 5%</code> | <code>net = gross - deduction</code><br>
                Uses ON DUPLICATE KEY UPDATE for re-entries on same date.
            </div>
        </div>`;
}