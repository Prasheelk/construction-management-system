// =====================================================
// SQL Concepts Demo Module - Interactive SQL Console
// Demonstrates ALL DBMS concepts interactively
// =====================================================

async function loadSQLDemo() {
    document.getElementById('pageContent').innerHTML = `
        <!-- Interactive SQL Console -->
        <div class="concept-card" style="border-left: 4px solid var(--primary);">
            <div class="concept-title">💻 Interactive SQL Console</div>
            <div class="concept-desc">Execute SELECT, SHOW, DESCRIBE, EXPLAIN queries against the live database (read-only mode).</div>
            <div class="sql-console">
                <textarea id="sqlQuery" class="sql-input" rows="4" placeholder="Enter SQL query here...">SELECT p.project_name, c.name AS client, p.budget, p.status
FROM Project p 
INNER JOIN Client c ON p.client_id = c.client_id
ORDER BY p.budget DESC;</textarea>
                <div class="sql-buttons">
                    <button class="btn btn-primary" onclick="executeSQL()">▶ Execute</button>
                    <button class="btn btn-secondary" onclick="clearSQL()">🗑️ Clear</button>
                </div>
            </div>
            <div id="sqlResult" class="sql-output">Results will appear here after executing a query...</div>
        </div>
        
        <!-- Quick Example Queries -->
        <div class="concept-card">
            <div class="concept-title">📝 Quick Query Examples</div>
            <div class="concept-desc">Click any query to load it into the console above</div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT p.project_name, c.name AS client, p.budget, p.status
FROM Project p 
INNER JOIN Client c ON p.client_id = c.client_id;\`)">INNER JOIN</button>
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT e.name, e.role, pa.role_in_project, p.project_name
FROM Employee e 
LEFT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id 
LEFT JOIN Project p ON pa.project_id = p.project_id;\`)">LEFT JOIN</button>
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT e.name, e.role, e.hourly_rate,
    (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role) AS role_avg
FROM Employee e
WHERE e.hourly_rate > (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role);\`)">Correlated Subquery</button>
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT status, COUNT(*) AS project_count,
    SUM(budget) AS total_budget, AVG(budget) AS avg_budget,
    MIN(budget) AS min_budget, MAX(budget) AS max_budget
FROM Project 
GROUP BY status
HAVING COUNT(*) >= 1;\`)">GROUP BY + HAVING</button>
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT * FROM v_project_summary;\`)">View: Project Summary</button>
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT * FROM v_material_stock_status;\`)">View: Stock Status</button>
                <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT * FROM v_employee_payroll ORDER BY total_earnings DESC;\`)">View: Payroll</button>
                <button class="btn btn-sm btn-secondary" onclick="setQuery(\`SHOW TABLES;\`)">SHOW TABLES</button>
                <button class="btn btn-sm btn-secondary" onclick="setQuery(\`DESCRIBE Project;\`)">DESCRIBE</button>
                <button class="btn btn-sm btn-secondary" onclick="setQuery(\`SHOW INDEX FROM Project;\`)">SHOW INDEX</button>
                <button class="btn btn-sm btn-secondary" onclick="setQuery(\`EXPLAIN SELECT * FROM Project WHERE status = 'In-Progress';\`)">EXPLAIN</button>
            </div>
        </div>

        <!-- DBMS Concepts Grid -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            
            <!-- DDL -->
            <div class="concept-card">
                <div class="concept-title">1️⃣ DDL - Data Definition Language</div>
                <div class="concept-desc">CREATE, ALTER, DROP, TRUNCATE</div>
                <button class="btn btn-sm btn-secondary" onclick="showDDLDemo()">View DDL Queries</button>
            </div>
            
            <!-- DML -->
            <div class="concept-card">
                <div class="concept-title">2️⃣ DML - Data Manipulation Language</div>
                <div class="concept-desc">INSERT, UPDATE, DELETE with conditions</div>
                <button class="btn btn-sm btn-secondary" onclick="showDMLDemo()">View DML Queries</button>
            </div>
            
            <!-- Constraints -->
            <div class="concept-card">
                <div class="concept-title">3️⃣ Constraints</div>
                <div class="concept-desc">PK, FK, UNIQUE, CHECK, DEFAULT, NOT NULL</div>
                <button class="btn btn-sm btn-secondary" onclick="showConstraintsDemo()">View Constraints</button>
            </div>
            
            <!-- Joins -->
            <div class="concept-card">
                <div class="concept-title">4️⃣ JOINs</div>
                <div class="concept-desc">INNER, LEFT, RIGHT, SELF JOIN</div>
                <button class="btn btn-sm btn-secondary" onclick="showJoinsDemo()">View JOIN Queries</button>
            </div>
            
            <!-- Subqueries -->
            <div class="concept-card">
                <div class="concept-title">5️⃣ Subqueries</div>
                <div class="concept-desc">Correlated & Non-correlated subqueries</div>
                <button class="btn btn-sm btn-secondary" onclick="showSubqueriesDemo()">View Subqueries</button>
            </div>
            
            <!-- Aggregate Functions -->
            <div class="concept-card">
                <div class="concept-title">6️⃣ Aggregate Functions</div>
                <div class="concept-desc">SUM, AVG, COUNT, MIN, MAX with HAVING</div>
                <button class="btn btn-sm btn-secondary" onclick="showAggregatesDemo()">View Aggregates</button>
            </div>
            
            <!-- Views -->
            <div class="concept-card">
                <div class="concept-title">7️⃣ Views</div>
                <div class="concept-desc">4 views: project_summary, stock_status, payroll, details</div>
                <button class="btn btn-sm btn-secondary" onclick="showViewsDemo()">View Definitions</button>
            </div>
            
            <!-- Stored Procedures -->
            <div class="concept-card">
                <div class="concept-title">8️⃣ Stored Procedures</div>
                <div class="concept-desc">5 procedures with IN/OUT parameters</div>
                <button class="btn btn-sm btn-secondary" onclick="showProceduresDemo()">View Procedures</button>
            </div>
            
            <!-- Triggers -->
            <div class="concept-card">
                <div class="concept-title">9️⃣ Triggers</div>
                <div class="concept-desc">6 triggers: BEFORE/AFTER INSERT/UPDATE</div>
                <button class="btn btn-sm btn-secondary" onclick="showTriggersDemo()">View Triggers</button>
            </div>
            
            <!-- Transactions -->
            <div class="concept-card" style="border-left: 4px solid var(--warning);">
                <div class="concept-title">🔟 Transactions (ACID)</div>
                <div class="concept-desc">COMMIT, ROLLBACK, SAVEPOINT demo</div>
                <div style="display: flex; gap: 8px; margin-top: 12px;">
                    <button class="btn btn-sm btn-success" onclick="testTransaction('commit')">🟢 Test COMMIT</button>
                    <button class="btn btn-sm btn-danger" onclick="testTransaction('rollback')">🔴 Test ROLLBACK</button>
                </div>
            </div>
            
            <!-- Indexes -->
            <div class="concept-card" style="border-left: 4px solid var(--info);">
                <div class="concept-title">1️⃣1️⃣ Indexes & Performance</div>
                <div class="concept-desc">Index optimization with EXPLAIN output</div>
                <button class="btn btn-sm btn-primary" onclick="testIndexPerformance()">⚡ Performance Test</button>
            </div>
            
            <!-- Window Functions -->
            <div class="concept-card">
                <div class="concept-title">1️⃣2️⃣ Window Functions</div>
                <div class="concept-desc">ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD</div>
                <button class="btn btn-sm btn-secondary" onclick="showWindowFunctionsDemo()">View Examples</button>
            </div>
            
        </div>
    `;
}

// =====================================================
// SQL EXECUTION
// =====================================================
async function executeSQL() {
    const query = document.getElementById('sqlQuery').value.trim();
    const resultDiv = document.getElementById('sqlResult');
    
    if (!query) {
        resultDiv.innerHTML = '<p class="text-muted">Enter a query to execute.</p>';
        return;
    }
    
    resultDiv.innerHTML = '<div class="loading">Executing query...</div>';
    
    try {
        const result = await apiCall('/sql/execute', 'POST', { query });
        
        if (result.error) {
            resultDiv.innerHTML = `<p class="text-danger">❌ Error: ${result.error}</p>`;
        } else if (result.data && Array.isArray(result.data) && result.data.length > 0) {
            resultDiv.innerHTML = renderResultTable(result.data);
        } else {
            resultDiv.innerHTML = '<p class="text-muted">Query executed successfully. No rows returned.</p>';
        }
    } catch (err) {
        resultDiv.innerHTML = `<p class="text-danger">Connection error: ${err.message}</p>`;
    }
}

function setQuery(query) {
    document.getElementById('sqlQuery').value = query;
    document.getElementById('sqlQuery').focus();
    closeModal();
    showToast('Query loaded! Click Execute to run.', 'info');
}

function clearSQL() {
    document.getElementById('sqlQuery').value = '';
    document.getElementById('sqlResult').innerHTML = 'Results will appear here...';
}

// =====================================================
// CONCEPT DEMOS
// =====================================================
function showDDLDemo() {
    showModal('DDL - Data Definition Language', `
        <div class="concept-card">
            <div class="concept-title">CREATE TABLE</div>
            <pre class="sql-output">CREATE TABLE Project (
    project_id INT PRIMARY KEY AUTO_INCREMENT,
    project_name VARCHAR(150) NOT NULL,
    client_id INT NOT NULL,
    budget DECIMAL(15,2) CHECK (budget >= 0),
    status ENUM('Planning','In-Progress','Completed','On-Hold'),
    FOREIGN KEY (client_id) REFERENCES Client(client_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);</pre>
        </div>
        <div class="concept-card">
            <div class="concept-title">ALTER TABLE</div>
            <pre class="sql-output">ALTER TABLE Employee ADD COLUMN email VARCHAR(100);
ALTER TABLE Employee MODIFY COLUMN hourly_rate DECIMAL(10,2);
ALTER TABLE Employee DROP COLUMN email;</pre>
        </div>
        <div class="concept-card">
            <div class="concept-title">DROP & TRUNCATE</div>
            <pre class="sql-output">DROP TABLE IF EXISTS temp_table;
TRUNCATE TABLE Material_Usage;  -- Removes all rows, resets AUTO_INCREMENT</pre>
        </div>
    `);
}

function showDMLDemo() {
    showModal('DML - Data Manipulation Language', `
        <div class="concept-card">
            <div class="concept-title">INSERT</div>
            <pre class="sql-output">INSERT INTO Client (name, email, phone, address)
VALUES ('NHAI', 'contact@nhai.gov.in', '01123456789', 'New Delhi');

-- Multi-row INSERT
INSERT INTO Material (name, unit, current_stock, reorder_level, unit_price)
VALUES ('Cement', 'Bags', 1250, 200, 380),
       ('Steel', 'Tons', 45, 10, 65000);</pre>
        </div>
        <div class="concept-card">
            <div class="concept-title">UPDATE with complex conditions</div>
            <pre class="sql-output">UPDATE Material 
SET current_stock = current_stock - 100
WHERE material_id = 1 AND current_stock >= 100;

UPDATE Payroll SET payment_status = 'Paid'
WHERE emp_id IN (SELECT emp_id FROM Employee WHERE role = 'Engineer');</pre>
        </div>
        <div class="concept-card">
            <div class="concept-title">DELETE with cascade</div>
            <pre class="sql-output">DELETE FROM Project WHERE project_id = 5;
-- CASCADE automatically removes:
--   Project_Assignment records
--   Material_Usage records
--   Attendance records</pre>
        </div>
    `);
}

function showConstraintsDemo() {
    showModal('Database Constraints', `
        <div class="concept-card">
            <pre class="sql-output">-- PRIMARY KEY: Uniquely identifies each row
client_id INT PRIMARY KEY AUTO_INCREMENT

-- FOREIGN KEY: Referential integrity
FOREIGN KEY (client_id) REFERENCES Client(client_id)
    ON DELETE RESTRICT ON UPDATE CASCADE

-- UNIQUE: No duplicate values
contact VARCHAR(15) UNIQUE

-- CHECK: Value validation
budget DECIMAL(15,2) CHECK (budget >= 0)
hourly_rate DECIMAL(10,2) CHECK (hourly_rate > 0)
CHECK (end_date IS NULL OR end_date >= start_date)

-- DEFAULT: Automatic values
status ENUM(...) DEFAULT 'Planning'
registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP

-- NOT NULL: Required fields
name VARCHAR(100) NOT NULL

-- Composite PRIMARY KEY (Junction table)
PRIMARY KEY (project_id, emp_id)

-- UNIQUE Compound Key
UNIQUE KEY unique_attendance (emp_id, date)</pre>
        </div>
    `);
}

function showJoinsDemo() {
    showModal('JOIN Operations', `
        <div class="concept-card">
            <div class="concept-title">INNER JOIN</div>
            <pre class="sql-output">SELECT p.project_name, c.name AS client, p.budget
FROM Project p INNER JOIN Client c ON p.client_id = c.client_id;</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT p.project_name, c.name AS client, p.budget, p.status
FROM Project p INNER JOIN Client c ON p.client_id = c.client_id;\`)">Try It</button>
        </div>
        <div class="concept-card">
            <div class="concept-title">LEFT JOIN</div>
            <pre class="sql-output">SELECT e.name, pa.role_in_project, p.project_name
FROM Employee e
LEFT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id
LEFT JOIN Project p ON pa.project_id = p.project_id;</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT e.name, e.role, pa.role_in_project, p.project_name
FROM Employee e
LEFT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id
LEFT JOIN Project p ON pa.project_id = p.project_id;\`)">Try It</button>
        </div>
        <div class="concept-card">
            <div class="concept-title">SELF JOIN</div>
            <pre class="sql-output">SELECT e1.name AS emp1, e2.name AS emp2, e1.role
FROM Employee e1
JOIN Employee e2 ON e1.role = e2.role AND e1.emp_id < e2.emp_id;</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT e1.name AS employee_1, e2.name AS employee_2, e1.role
FROM Employee e1
JOIN Employee e2 ON e1.role = e2.role AND e1.emp_id < e2.emp_id
ORDER BY e1.role;\`)">Try It</button>
        </div>
    `);
}

function showSubqueriesDemo() {
    showModal('Subqueries', `
        <div class="concept-card">
            <div class="concept-title">Non-correlated Subquery</div>
            <pre class="sql-output">SELECT name, hourly_rate FROM Employee
WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM Employee);</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT name, role, hourly_rate FROM Employee
WHERE hourly_rate > (SELECT AVG(hourly_rate) FROM Employee)
ORDER BY hourly_rate DESC;\`)">Try It</button>
        </div>
        <div class="concept-card">
            <div class="concept-title">Correlated Subquery</div>
            <pre class="sql-output">SELECT e.name, e.role, e.hourly_rate,
    (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role) AS role_avg
FROM Employee e
WHERE e.hourly_rate > (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role);</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT e.name, e.role, e.hourly_rate,
    (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role) AS role_avg
FROM Employee e
WHERE e.hourly_rate > (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role);\`)">Try It</button>
        </div>
    `);
}

function showAggregatesDemo() {
    showModal('Aggregate Functions', `
        <div class="concept-card">
            <pre class="sql-output">-- GROUP BY with all aggregate functions
SELECT 
    status,
    COUNT(*) AS project_count,
    SUM(budget) AS total_budget,
    AVG(budget) AS avg_budget,
    MIN(budget) AS min_budget,
    MAX(budget) AS max_budget
FROM Project
GROUP BY status
HAVING COUNT(*) >= 1;</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT status,
    COUNT(*) AS project_count,
    SUM(budget) AS total_budget,
    ROUND(AVG(budget), 2) AS avg_budget,
    MIN(budget) AS min_budget,
    MAX(budget) AS max_budget
FROM Project
GROUP BY status
HAVING COUNT(*) >= 1
ORDER BY total_budget DESC;\`)">Try It</button>
        </div>
    `);
}

function showViewsDemo() {
    showModal('Database Views', `
        <div class="concept-card">
            <div class="concept-title">v_project_summary</div>
            <div class="concept-desc">Project details with client, cost breakdown, budget utilization</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_project_summary;')">Query View</button>
        </div>
        <div class="concept-card">
            <div class="concept-title">v_material_stock_status</div>
            <div class="concept-desc">Materials with stock alerts, supplier info, usage stats</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_material_stock_status;')">Query View</button>
        </div>
        <div class="concept-card">
            <div class="concept-title">v_employee_payroll</div>
            <div class="concept-desc">Employee payroll with attendance and project assignment stats</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_employee_payroll;')">Query View</button>
        </div>
        <div class="concept-card">
            <div class="concept-title">v_project_employee_details</div>
            <div class="concept-desc">All project-employee assignments with full details</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_project_employee_details;')">Query View</button>
        </div>
    `);
}

function showProceduresDemo() {
    showModal('Stored Procedures', `
        <div class="concept-card">
            <div class="concept-title">sp_get_project_details(IN project_id, OUT employees, OUT mat_cost, OUT labor_cost)</div>
            <div class="concept-desc">Returns comprehensive project info with budget breakdown</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">sp_assign_employee(IN project_id, IN emp_id, IN role, OUT status)</div>
            <div class="concept-desc">Validates project status and prevents duplicate assignments</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">sp_low_stock_report()</div>
            <div class="concept-desc">Returns materials below reorder with supplier and cost info</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">sp_monthly_payroll(IN month, IN year, OUT total)</div>
            <div class="concept-desc">Detailed monthly payroll breakdown per employee</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">sp_transaction_demo(IN action)</div>
            <div class="concept-desc">Demonstrates SAVEPOINT, ROLLBACK, COMMIT</div>
        </div>
    `);
}

function showTriggersDemo() {
    showModal('Database Triggers', `
        <div class="concept-card">
            <div class="concept-title">1. trg_prevent_negative_stock <span class="badge badge-warning">BEFORE INSERT</span></div>
            <div class="concept-desc">Prevents material usage if insufficient stock. Uses SIGNAL SQLSTATE '45000'.</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">2. trg_update_stock_after_usage <span class="badge badge-info">AFTER INSERT</span></div>
            <div class="concept-desc">Auto-reduces material stock when usage is recorded.</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">3. trg_calc_payroll <span class="badge badge-info">AFTER INSERT</span></div>
            <div class="concept-desc">Auto-calculates payroll: regular + overtime at 1.5x rate.</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">4. trg_validate_project_dates <span class="badge badge-warning">BEFORE INSERT</span></div>
            <div class="concept-desc">Ensures end_date >= start_date on project creation.</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">5. trg_validate_project_dates_update <span class="badge badge-warning">BEFORE UPDATE</span></div>
            <div class="concept-desc">Same validation on project update.</div>
        </div>
        <div class="concept-card">
            <div class="concept-title">6. trg_recalc_payroll_on_update <span class="badge badge-info">AFTER UPDATE</span></div>
            <div class="concept-desc">Recalculates payroll when attendance is modified.</div>
        </div>
    `);
}

function showWindowFunctionsDemo() {
    showModal('Window Functions', `
        <div class="concept-card">
            <div class="concept-title">Ranking Functions</div>
            <pre class="sql-output">SELECT 
    RANK() OVER (ORDER BY total_cost DESC) as rank_num,
    DENSE_RANK() OVER (ORDER BY total_cost DESC) as dense_rank,
    ROW_NUMBER() OVER (ORDER BY total_cost DESC) as row_num,
    material_name, total_cost
FROM (
    SELECT m.name as material_name, SUM(mu.quantity_used * m.unit_price) as total_cost
    FROM Material_Usage mu JOIN Material m ON mu.material_id = m.material_id
    GROUP BY m.material_id
) t;</pre>
        </div>
        <div class="concept-card">
            <div class="concept-title">LAG / LEAD</div>
            <pre class="sql-output">SELECT project_name, budget,
    LAG(budget, 1) OVER (ORDER BY start_date) as prev_budget,
    LEAD(budget, 1) OVER (ORDER BY start_date) as next_budget,
    budget - LAG(budget, 1) OVER (ORDER BY start_date) as budget_change
FROM Project ORDER BY start_date;</pre>
            <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT project_name, budget,
    LAG(budget, 1) OVER (ORDER BY start_date) as prev_budget,
    LEAD(budget, 1) OVER (ORDER BY start_date) as next_budget,
    budget - LAG(budget, 1) OVER (ORDER BY start_date) as budget_change
FROM Project ORDER BY start_date;\`)">Try It</button>
        </div>
    `);
}

// =====================================================
// TRANSACTION DEMO
// =====================================================
async function testTransaction(action) {
    showModal(`Transaction Demo: ${action.toUpperCase()}`, `
        <div id="txDemoContent"><div class="loading">Running transaction...</div></div>
    `);
    
    try {
        const result = await apiCall('/sql/transaction-demo', 'POST', { action });
        
        let html = '<div class="transaction-steps">';
        
        if (result.steps) {
            result.steps.forEach(step => {
                const statusClass = step.status.toLowerCase().includes('roll') ? 'rollback' : 
                                   step.status.toLowerCase().includes('commit') ? 'committed' :
                                   step.status.toLowerCase().includes('verif') ? 'verified' : 'ok';
                
                html += `
                    <div class="tx-step ${statusClass}">
                        <div class="tx-step-number">${step.step}</div>
                        <div>
                            <strong>${step.action}</strong>
                            ${step.value !== undefined ? ` — Value: <code>${step.value}</code>` : ''}
                            <span class="badge badge-${statusClass === 'ok' ? 'success' : statusClass === 'rollback' ? 'warning' : statusClass === 'committed' ? 'info' : 'success'}" style="margin-left: 8px;">${step.status}</span>
                        </div>
                    </div>
                `;
            });
        }
        
        html += '</div>';
        html += `<div class="concept-card" style="margin-top: 16px; background: ${action === 'rollback' ? 'var(--warning-light)' : 'var(--success-light)'};">
            <div class="concept-title">${action === 'rollback' ? '🔴' : '🟢'} Result</div>
            <p>${result.result || 'Transaction completed.'}</p>
        </div>`;
        
        document.getElementById('txDemoContent').innerHTML = html;
    } catch (err) {
        document.getElementById('txDemoContent').innerHTML = `<p class="text-danger">Error: ${err.message}. Ensure database is connected.</p>`;
    }
}

// =====================================================
// INDEX PERFORMANCE TEST
// =====================================================
async function testIndexPerformance() {
    showModal('Index Performance Test', `
        <div id="indexDemoContent"><div class="loading">Running EXPLAIN analysis...</div></div>
    `);
    
    try {
        const result = await apiCall('/sql/index-demo', 'POST', {});
        
        let html = '';
        
        if (result.explainSimple) {
            html += `
                <div class="concept-card">
                    <div class="concept-title">EXPLAIN: SELECT * FROM Project WHERE status = 'In-Progress'</div>
                    <div class="concept-desc">Query uses index <strong>idx_project_status</strong> on status column</div>
                    ${renderResultTable(result.explainSimple)}
                </div>
            `;
        }
        
        if (result.explainJoin) {
            html += `
                <div class="concept-card">
                    <div class="concept-title">EXPLAIN: JOIN with indexed columns</div>
                    <div class="concept-desc">JOIN optimization using idx_project_client index</div>
                    ${renderResultTable(result.explainJoin)}
                </div>
            `;
        }
        
        if (result.indexes) {
            html += `
                <div class="concept-card">
                    <div class="concept-title">Indexes on Project Table</div>
                    ${renderResultTable(result.indexes)}
                </div>
            `;
        }
        
        html += `
            <div class="concept-card" style="background: var(--info-light);">
                <div class="concept-title">💡 Performance Impact</div>
                <p>${result.improvement}</p>
            </div>
        `;
        
        document.getElementById('indexDemoContent').innerHTML = html;
    } catch (err) {
        document.getElementById('indexDemoContent').innerHTML = `<p class="text-danger">Error. Connect to database first.</p>`;
    }
}