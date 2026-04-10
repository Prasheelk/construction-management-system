// =====================================================
// Dashboard Module - Role-based views with Chart.js
// =====================================================

async function loadDashboard() {
    const roleContent = getRoleDashboard();
    
    document.getElementById('pageContent').innerHTML = `
        ${roleContent.banner}
        <div class="stats-grid">${roleContent.stats}</div>
        <div class="charts-grid">${roleContent.charts}</div>
        ${roleContent.tables}
    `;
    
    await loadDashboardData();
}

function getRoleDashboard() {
    if (currentRole === 'Admin') return getAdminDashboard();
    if (currentRole === 'Engineer') return getEngineerDashboard();
    return getSupervisorDashboard();
}

// =====================================================
// ADMIN DASHBOARD
// =====================================================
function getAdminDashboard() {
    return {
        banner: `
            <div class="welcome-banner">
                <div class="welcome-text">
                    <h2>Welcome back, ${currentUser}! 👋</h2>
                    <p>Here's what's happening with your construction projects today.</p>
                </div>
                <div class="role-badge">🔧 Administrator</div>
            </div>
        `,
        stats: `
            <div class="stat-card" data-tooltip="DBMS: COUNT(*) aggregate function">
                <div class="stat-icon">📁</div>
                <h3>Total Projects</h3>
                <div class="stat-value" id="totalProjects">-</div>
                <div class="stat-trend positive">Active pipeline</div>
            </div>
            <div class="stat-card" data-tooltip="DBMS: SELECT COUNT(*) FROM Employee">
                <div class="stat-icon">👥</div>
                <h3>Active Employees</h3>
                <div class="stat-value" id="activeEmployees">-</div>
                <div class="stat-trend">Across all sites</div>
            </div>
            <div class="stat-card" data-tooltip="DBMS: SUM(budget) aggregate with WHERE clause">
                <div class="stat-icon">💰</div>
                <h3>Active Budget</h3>
                <div class="stat-value" id="totalBudget">-</div>
                <div class="stat-trend">In-progress projects</div>
            </div>
            <div class="stat-card" data-tooltip="DBMS: Subquery with comparison operators">
                <div class="stat-icon">⚠️</div>
                <h3>Low Stock Alerts</h3>
                <div class="stat-value" id="lowStockAlerts">-</div>
                <div class="stat-trend negative">Needs attention</div>
            </div>
        `,
        charts: `
            <div class="chart-card">
                <h3>📊 Budget by Project Status</h3>
                <div style="position:relative; height:220px; max-height:220px;">
                    <canvas id="budgetChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>👥 Employee Role Distribution</h3>
                <div style="position:relative; height:220px; max-height:220px;">
                    <canvas id="roleChart"></canvas>
                </div>
            </div>
        `,
        tables: `
            <div class="table-container">
                <div class="table-header">
                    <h3>📋 Recent Projects Overview</h3>
                    <span class="concept-badge" data-tooltip="DBMS: LEFT JOIN between Project and Client tables">INNER JOIN</span>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Project</th>
                            <th>Client</th>
                            <th>Budget</th>
                            <th>Progress</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="projectOverviewBody">
                        <tr><td colspan="5" class="loading">Loading projects...</td></tr>
                    </tbody>
                </table>
            </div>
        `
    };
}

// =====================================================
// ENGINEER DASHBOARD
// =====================================================
function getEngineerDashboard() {
    return {
        banner: `
            <div class="welcome-banner" style="background: linear-gradient(135deg, #059669 0%, #10b981 100%);">
                <div class="welcome-text">
                    <h2>Welcome, Engineer ${currentUser}! 👷</h2>
                    <p>Track your assigned projects and material requirements.</p>
                </div>
                <div class="role-badge">📐 Site Engineer</div>
            </div>
        `,
        stats: `
            <div class="stat-card">
                <div class="stat-icon">📁</div>
                <h3>Assigned Projects</h3>
                <div class="stat-value" id="assignedProjects">-</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📋</div>
                <h3>Pending Tasks</h3>
                <div class="stat-value" id="pendingTasks">-</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🧱</div>
                <h3>Material Requests</h3>
                <div class="stat-value" id="materialRequests">-</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">⏰</div>
                <h3>Today's Status</h3>
                <div class="stat-value" id="todayAttendance">-</div>
            </div>
        `,
        charts: '',
        tables: `
            <div class="table-container">
                <div class="table-header">
                    <h3>📐 My Assigned Projects</h3>
                </div>
                <table class="data-table">
                    <thead>
                        <tr><th>Project</th><th>Role</th><th>Assigned</th><th>Status</th></tr>
                    </thead>
                    <tbody id="engineerProjectsBody">
                        <tr><td colspan="4" class="loading">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `
    };
}

// =====================================================
// SUPERVISOR DASHBOARD
// =====================================================
function getSupervisorDashboard() {
    return {
        banner: `
            <div class="welcome-banner" style="background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);">
                <div class="welcome-text">
                    <h2>Welcome, Supervisor ${currentUser}! 👨‍💼</h2>
                    <p>Manage your team and monitor site progress.</p>
                </div>
                <div class="role-badge">👔 Site Supervisor</div>
            </div>
        `,
        stats: `
            <div class="stat-card">
                <div class="stat-icon">👥</div>
                <h3>Team Members</h3>
                <div class="stat-value" id="teamMembers">-</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">✅</div>
                <h3>Present Today</h3>
                <div class="stat-value" id="presentToday">-</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📊</div>
                <h3>Site Progress</h3>
                <div class="stat-value" id="siteProgress">-</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🛡️</div>
                <h3>Safety Score</h3>
                <div class="stat-value" id="safetyIncidents">-</div>
            </div>
        `,
        charts: '',
        tables: `
            <div class="table-container">
                <div class="table-header">
                    <h3>👔 Today's Team Attendance</h3>
                    <button class="btn btn-primary btn-sm" onclick="loadAttendance()">Mark Attendance</button>
                </div>
                <table class="data-table">
                    <thead>
                        <tr><th>Employee</th><th>Role</th><th>Check-in</th><th>Status</th></tr>
                    </thead>
                    <tbody id="supervisorAttendanceBody">
                        <tr><td colspan="4" class="loading">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `
    };
}

// =====================================================
// LOAD DATA
// =====================================================
async function loadDashboardData() {
    try {
        let endpoint = '/dashboard/stats';
        if (currentRole === 'Engineer') endpoint = '/dashboard/engineer-stats';
        else if (currentRole === 'Supervisor') endpoint = '/dashboard/supervisor-stats';
        
        const stats = await apiCall(endpoint);
        
        if (currentRole === 'Admin') {
            setVal('totalProjects', stats.totalProjects || 0);
            setVal('activeEmployees', stats.activeEmployees || 0);
            setVal('totalBudget', formatCurrency(stats.totalBudget || 0));
            setVal('lowStockAlerts', stats.lowStockAlerts || 0);
            loadProjectOverview();
            loadBudgetChart();
            loadRoleChart();
        } else if (currentRole === 'Engineer') {
            setVal('assignedProjects', stats.assignedProjects || 2);
            setVal('pendingTasks', stats.pendingTasks || 5);
            setVal('materialRequests', stats.materialRequests || 3);
            setVal('todayAttendance', stats.todayAttendance || 'Present');
            loadEngineerProjects();
        } else {
            setVal('teamMembers', stats.teamMembers || 8);
            setVal('presentToday', stats.presentToday || 7);
            setVal('siteProgress', (stats.siteProgress || 65) + '%');
            setVal('safetyIncidents', (stats.safetyIncidents || 0) + '/10');
            loadSupervisorAttendance();
        }
    } catch (err) {
        console.error('Dashboard load error:', err);
    }
}

function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

// =====================================================
// CHARTS
// =====================================================
async function loadBudgetChart() {
    try {
        const data = await apiCall('/dashboard/budget-chart');
        if (!data || data.error) return;
        
        const colors = {
            'In-Progress': '#6366f1',
            'Planning': '#f59e0b',
            'Completed': '#10b981',
            'On-Hold': '#ef4444'
        };
        
        createChart('budgetChart', {
            type: 'doughnut',
            data: {
                labels: data.map(d => `${d.status} (${d.count})`),
                datasets: [{
                    data: data.map(d => d.total_budget),
                    backgroundColor: data.map(d => colors[d.status] || '#64748b'),
                    borderWidth: 0,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 0,
                plugins: {
                    legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, font: { size: 12, family: 'Inter' } } },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.label}: ₹${(ctx.raw / 10000000).toFixed(2)} Cr`
                        }
                    }
                },
                cutout: '60%'
            }
        });
    } catch (err) {
        console.error('Budget chart error:', err);
    }
}

async function loadRoleChart() {
    try {
        const data = await apiCall('/employees/role-distribution');
        if (!data || data.error) return;
        
        const barColors = ['#6366f1', '#8b5cf6', '#a855f7', '#10b981', '#f59e0b'];
        
        createChart('roleChart', {
            type: 'bar',
            data: {
                labels: data.map(d => d.role),
                datasets: [{
                    label: 'Employees',
                    data: data.map(d => d.emp_count),
                    backgroundColor: barColors.slice(0, data.length),
                    borderRadius: 6,
                    borderSkipped: false,
                    barThickness: 36
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                resizeDelay: 0,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            afterLabel: (ctx) => `Avg Rate: ₹${data[ctx.dataIndex].avg_rate}/hr`
                        }
                    }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1, font: { family: 'Inter' } }, grid: { color: '#f1f5f9' } },
                    x: { grid: { display: false }, ticks: { font: { family: 'Inter', weight: 600 } } }
                }
            }
        });
    } catch (err) {
        console.error('Role chart error:', err);
    }
}

// =====================================================
// TABLE LOADERS
// =====================================================
async function loadProjectOverview() {
    try {
        const projects = await apiCall('/projects');
        const tbody = document.getElementById('projectOverviewBody');
        if (!tbody) return;
        
        if (projects && Array.isArray(projects) && projects.length > 0) {
            tbody.innerHTML = projects.slice(0, 5).map(p => `
                <tr>
                    <td><strong>${p.project_name}</strong></td>
                    <td>${p.client_name || 'N/A'}</td>
                    <td>${formatCurrency(p.budget)}</td>
                    <td>
                        <div class="progress-bar" style="width: 120px;">
                            <div class="progress-fill" style="width: ${getProgress(p.status)}%;"></div>
                        </div>
                    </td>
                    <td><span class="badge badge-${getStatusClass(p.status)}">${p.status || 'Planning'}</span></td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="5" class="text-muted text-center">No projects found</td></tr>';
        }
    } catch (err) {
        console.error('Error loading projects overview:', err);
    }
}

async function loadEngineerProjects() {
    const tbody = document.getElementById('engineerProjectsBody');
    if (!tbody) return;
    tbody.innerHTML = `
        <tr><td><strong>Highway Extension NH-48</strong></td><td>Site Engineer</td><td>15 Jan 2024</td><td><span class="badge badge-info">In-Progress</span></td></tr>
        <tr><td><strong>Bridge Rehabilitation Pune</strong></td><td>Inspection Engineer</td><td>10 Feb 2024</td><td><span class="badge badge-success">Completed</span></td></tr>
    `;
}

async function loadSupervisorAttendance() {
    const tbody = document.getElementById('supervisorAttendanceBody');
    if (!tbody) return;
    tbody.innerHTML = `
        <tr><td><strong>Rajesh Kumar</strong></td><td>Engineer</td><td>09:00 AM</td><td><span class="badge badge-success">Present</span></td></tr>
        <tr><td><strong>Suresh Patel</strong></td><td>Worker</td><td>09:15 AM</td><td><span class="badge badge-success">Present</span></td></tr>
        <tr><td><strong>Ramesh Yadav</strong></td><td>Worker</td><td>—</td><td><span class="badge badge-danger">Absent</span></td></tr>
    `;
}