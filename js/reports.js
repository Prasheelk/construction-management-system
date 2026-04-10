// =====================================================
// Reports Module - Complex queries & views
// Demonstrates: Views, Window Functions, Complex JOINs
// =====================================================

async function loadReports() {
    document.getElementById('pageContent').innerHTML = `
        <div class="action-bar">
            <h3 style="font-weight: 700;">📈 Generate Reports</h3>
            <span class="concept-badge">Views + Window Functions + Complex JOINs</span>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
            <div class="concept-card" style="cursor: pointer;" onclick="loadProjectSummaryReport()">
                <div class="concept-title">📁 Project Summary Report</div>
                <div class="concept-desc">Uses <strong>v_project_summary</strong> view with JOINs, subqueries, and aggregate functions to show budget utilization.</div>
                <span class="badge badge-info">VIEW</span>
                <span class="badge badge-info">LEFT JOIN</span>
                <span class="badge badge-info">Subquery</span>
            </div>
            <div class="concept-card" style="cursor: pointer;" onclick="loadPayrollReport()">
                <div class="concept-title">💰 Employee Payroll Report</div>
                <div class="concept-desc">Uses <strong>v_employee_payroll</strong> view combining Employee, Attendance, and Payroll with GROUP BY.</div>
                <span class="badge badge-info">VIEW</span>
                <span class="badge badge-info">GROUP BY</span>
                <span class="badge badge-info">HAVING</span>
            </div>
            <div class="concept-card" style="cursor: pointer;" onclick="loadMaterialConsumptionReport()">
                <div class="concept-title">📊 Material Consumption Ranking</div>
                <div class="concept-desc">Uses <strong>Window Functions</strong>: RANK(), DENSE_RANK(), ROW_NUMBER() to rank materials by cost.</div>
                <span class="badge badge-info">RANK()</span>
                <span class="badge badge-info">DENSE_RANK()</span>
                <span class="badge badge-info">ROW_NUMBER()</span>
            </div>
            <div class="concept-card" style="cursor: pointer;" onclick="loadWindowFunctionReport()">
                <div class="concept-title">📈 Budget Trend Analysis</div>
                <div class="concept-desc">Uses <strong>LAG/LEAD</strong> window functions for month-over-month project budget comparison.</div>
                <span class="badge badge-info">LAG()</span>
                <span class="badge badge-info">LEAD()</span>
                <span class="badge badge-warning">Window Fn</span>
            </div>
            <div class="concept-card" style="cursor: pointer;" onclick="loadComplexQueryReport()">
                <div class="concept-title">🔗 Complex Query Demos</div>
                <div class="concept-desc">Correlated subqueries, SELF JOIN, RIGHT JOIN, employees above department average rate.</div>
                <span class="badge badge-info">SELF JOIN</span>
                <span class="badge badge-info">Correlated Subquery</span>
                <span class="badge badge-warning">RIGHT JOIN</span>
            </div>
            <div class="concept-card" style="cursor: pointer;" onclick="loadStockStatusReport()">
                <div class="concept-title">🧱 Stock Status Report</div>
                <div class="concept-desc">Uses <strong>v_material_stock_status</strong> view with CASE expressions and supplier lookup subqueries.</div>
                <span class="badge badge-info">VIEW</span>
                <span class="badge badge-info">CASE</span>
                <span class="badge badge-info">Subquery</span>
            </div>
        </div>
        
        <div id="reportOutput"></div>
    `;
}

async function loadProjectSummaryReport() {
    document.getElementById('reportOutput').innerHTML = '<div class="loading">Querying v_project_summary view...</div>';
    
    try {
        const data = await apiCall('/reports/project-summary');
        
        document.getElementById('reportOutput').innerHTML = `
            <div class="table-container">
                <div class="table-header">
                    <h3>📁 v_project_summary View Results</h3>
                    <span class="concept-badge">SELECT * FROM v_project_summary</span>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Project</th>
                            <th>Client</th>
                            <th>Budget</th>
                            <th>Material Cost</th>
                            <th>Labor Cost</th>
                            <th>Remaining</th>
                            <th>Utilization</th>
                            <th>Employees</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map(d => `
                            <tr>
                                <td><strong>${d.project_name}</strong></td>
                                <td>${d.client_name}</td>
                                <td>${formatCurrency(d.budget)}</td>
                                <td>${formatCurrency(d.material_cost)}</td>
                                <td>${formatCurrency(d.labor_cost)}</td>
                                <td class="${d.remaining_budget < 0 ? 'text-danger' : 'text-success'}">${formatCurrency(d.remaining_budget)}</td>
                                <td>
                                    <div class="progress-bar" style="width:80px;display:inline-block;vertical-align:middle;">
                                        <div class="progress-fill" style="width:${Math.min(d.budget_utilization_pct || 0, 100)}%"></div>
                                    </div>
                                    <span style="margin-left:6px;font-size:12px;">${d.budget_utilization_pct || 0}%</span>
                                </td>
                                <td>${d.employee_count}</td>
                                <td><span class="badge badge-${getStatusClass(d.status)}">${d.status}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        document.getElementById('reportOutput').innerHTML = '<div class="concept-card"><p class="text-danger">Error loading report. Ensure database is connected.</p></div>';
    }
}

async function loadPayrollReport() {
    document.getElementById('reportOutput').innerHTML = '<div class="loading">Querying v_employee_payroll view...</div>';
    
    try {
        const data = await apiCall('/reports/employee-payroll');
        
        document.getElementById('reportOutput').innerHTML = `
            <div class="table-container">
                <div class="table-header">
                    <h3>💰 v_employee_payroll View Results</h3>
                    <span class="concept-badge">SELECT * FROM v_employee_payroll ORDER BY total_earnings DESC</span>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Role</th>
                            <th>Rate/hr</th>
                            <th>Days</th>
                            <th>Regular Hrs</th>
                            <th>OT Hrs</th>
                            <th>Total Earnings</th>
                            <th>Pending</th>
                            <th>Projects</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map(d => `
                            <tr>
                                <td><strong>${d.employee_name}</strong></td>
                                <td><span class="badge badge-info">${d.role}</span></td>
                                <td>₹${Number(d.hourly_rate).toLocaleString()}</td>
                                <td>${d.total_days_worked}</td>
                                <td>${d.total_regular_hours}h</td>
                                <td>${d.total_overtime_hours}h</td>
                                <td><strong>${formatCurrency(d.total_earnings)}</strong></td>
                                <td>${formatCurrency(d.pending_amount)}</td>
                                <td>${d.assigned_projects}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        document.getElementById('reportOutput').innerHTML = '<div class="concept-card"><p class="text-danger">Error. Connect to database first.</p></div>';
    }
}

async function loadMaterialConsumptionReport() {
    document.getElementById('reportOutput').innerHTML = '<div class="loading">Running window function query...</div>';
    
    try {
        const data = await apiCall('/reports/material-consumption');
        
        document.getElementById('reportOutput').innerHTML = `
            <div class="table-container">
                <div class="table-header">
                    <h3>📊 Material Consumption Ranking</h3>
                    <span class="concept-badge">RANK() OVER (ORDER BY ...)</span>
                </div>
                <div class="concept-desc" style="margin-bottom: 16px;">
                    <code style="background:#f1f5f9;padding:4px 8px;border-radius:4px;font-size:12px;">
                        SELECT RANK() OVER (ORDER BY SUM(cost) DESC), material_name, ... FROM Material_Usage GROUP BY material_id
                    </code>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Material</th>
                            <th>Unit</th>
                            <th>Total Used</th>
                            <th>Total Cost</th>
                            <th>Projects</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.map(d => `
                            <tr>
                                <td><strong>#${d.cost_rank}</strong></td>
                                <td><strong>${d.material_name}</strong></td>
                                <td>${d.unit}</td>
                                <td>${formatNumber(d.total_used)}</td>
                                <td>${formatCurrency(d.total_cost)}</td>
                                <td>${d.project_count}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (err) {
        document.getElementById('reportOutput').innerHTML = '<div class="concept-card"><p class="text-danger">Error. Connect to database first.</p></div>';
    }
}

async function loadWindowFunctionReport() {
    document.getElementById('reportOutput').innerHTML = '<div class="loading">Running LAG/LEAD queries...</div>';
    
    try {
        const data = await apiCall('/sql/window-functions');
        
        let html = `
            <div class="table-container">
                <div class="table-header">
                    <h3>📊 Material Cost Ranking (Window Functions)</h3>
                    <span class="concept-badge">ROW_NUMBER() | RANK() | DENSE_RANK()</span>
                </div>
                ${renderResultTable(data.ranking)}
            </div>
            <div class="table-container">
                <div class="table-header">
                    <h3>📈 Project Budget Trend (LAG/LEAD)</h3>
                    <span class="concept-badge">LAG(budget) | LEAD(budget)</span>
                </div>
                <div class="concept-desc" style="margin-bottom: 12px;">
                    Shows each project's budget compared to previous and next project (ordered by start date).
                </div>
                ${renderResultTable(data.lagLead)}
            </div>
        `;
        
        document.getElementById('reportOutput').innerHTML = html;
    } catch (err) {
        document.getElementById('reportOutput').innerHTML = '<div class="concept-card"><p class="text-danger">Error loading window function results.</p></div>';
    }
}

async function loadComplexQueryReport() {
    document.getElementById('reportOutput').innerHTML = '<div class="loading">Running complex queries...</div>';
    
    try {
        const data = await apiCall('/sql/complex-queries');
        
        let html = '';
        
        if (data.aboveAvg) {
            html += `
                <div class="table-container">
                    <div class="table-header">
                        <h3>🔗 Employees Above Role Average (Correlated Subquery)</h3>
                        <span class="concept-badge">Correlated Subquery</span>
                    </div>
                    <div class="concept-desc" style="margin-bottom: 12px;">
                        <code style="background:#f1f5f9;padding:4px 8px;border-radius:4px;font-size:11px;">
                            WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM Employee e2 WHERE e2.role = e.role)
                        </code>
                    </div>
                    ${renderResultTable(data.aboveAvg)}
                </div>
            `;
        }
        
        if (data.selfJoin) {
            html += `
                <div class="table-container">
                    <div class="table-header">
                        <h3>🔗 Same-Role Employee Pairs (SELF JOIN)</h3>
                        <span class="concept-badge">SELF JOIN</span>
                    </div>
                    <div class="concept-desc" style="margin-bottom: 12px;">
                        <code style="background:#f1f5f9;padding:4px 8px;border-radius:4px;font-size:11px;">
                            FROM Employee e1 JOIN Employee e2 ON e1.role = e2.role AND e1.emp_id < e2.emp_id
                        </code>
                    </div>
                    ${renderResultTable(data.selfJoin)}
                </div>
            `;
        }
        
        if (data.rightJoin) {
            html += `
                <div class="table-container">
                    <div class="table-header">
                        <h3>🔗 All Projects with Employees (RIGHT JOIN)</h3>
                        <span class="concept-badge">RIGHT JOIN</span>
                    </div>
                    ${renderResultTable(data.rightJoin)}
                </div>
            `;
        }
        
        document.getElementById('reportOutput').innerHTML = html || '<div class="concept-card"><p class="text-muted">Connect to database to see complex query results.</p></div>';
    } catch (err) {
        document.getElementById('reportOutput').innerHTML = '<div class="concept-card"><p class="text-danger">Error. Connect to database first.</p></div>';
    }
}

async function loadStockStatusReport() {
    document.getElementById('reportOutput').innerHTML = '<div class="loading">Querying v_material_stock_status view...</div>';
    
    try {
        const data = await apiCall('/materials/stock-status');
        
        document.getElementById('reportOutput').innerHTML = `
            <div class="table-container">
                <div class="table-header">
                    <h3>🧱 v_material_stock_status View Results</h3>
                    <span class="concept-badge">VIEW + CASE + LEFT JOIN</span>
                </div>
                ${renderResultTable(data)}
            </div>
        `;
    } catch (err) {
        document.getElementById('reportOutput').innerHTML = '<div class="concept-card"><p class="text-danger">Error. Connect to database first.</p></div>';
    }
}
