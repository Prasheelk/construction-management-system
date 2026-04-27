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
                <div class="concept-title">7️⃣ Views (13 Views)</div>
                <div class="concept-desc">project_summary, stock_status, payroll, attendance_summary, absent_today</div>
                <button class="btn btn-sm btn-secondary" onclick="showViewsDemo()">View Definitions</button>
            </div>
            <!-- Stored Procedures -->
            <div class="concept-card">
                <div class="concept-title">8️⃣ Stored Procedures (13)</div>
                <div class="concept-desc">IN/OUT params, CURSOR, CTE, UNION, validation</div>
                <button class="btn btn-sm btn-secondary" onclick="showProceduresDemo()">View Procedures</button>
            </div>
            <!-- Triggers -->
            <div class="concept-card">
                <div class="concept-title">9️⃣ Triggers (11)</div>
                <div class="concept-desc">BEFORE/AFTER INSERT/UPDATE/DELETE + Audit Logging</div>
                <button class="btn btn-sm btn-secondary" onclick="showTriggersDemo()">View Triggers</button>
            </div>
            <!-- Transactions -->
            <div class="concept-card" style="border-left: 4px solid var(--warning);">
                <div class="concept-title">🔟 Transactions (ACID)</div>
                <div class="concept-desc">COMMIT, ROLLBACK, SAVEPOINT demo</div>
                <div style="display:flex;gap:8px;margin-top:12px;">
                    <button class="btn btn-sm btn-success" onclick="testTransaction('commit')">🟢 COMMIT</button>
                    <button class="btn btn-sm btn-danger" onclick="testTransaction('rollback')">🔴 ROLLBACK</button>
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
            <!-- NEW: CTE -->
            <div class="concept-card" style="border-left: 4px solid #8b5cf6;">
                <div class="concept-title">1️⃣3️⃣ CTE (Common Table Expressions)</div>
                <div class="concept-desc">WITH clause for readable subqueries</div>
                <button class="btn btn-sm btn-primary" onclick="demoCTE()">▶ Run CTE Demo</button>
            </div>
            <!-- NEW: CURSOR -->
            <div class="concept-card" style="border-left: 4px solid #ec4899;">
                <div class="concept-title">1️⃣4️⃣ CURSOR</div>
                <div class="concept-desc">Row-by-row processing for batch payroll</div>
                <button class="btn btn-sm btn-primary" onclick="demoCursor()">▶ Run Cursor Demo</button>
            </div>
            <!-- NEW: UDF -->
            <div class="concept-card" style="border-left: 4px solid #f59e0b;">
                <div class="concept-title">1️⃣5️⃣ User-Defined Functions (UDF)</div>
                <div class="concept-desc">fn_calc_gross_pay, fn_attendance_percentage, fn_format_inr</div>
                <button class="btn btn-sm btn-primary" onclick="demoUDF()">▶ Run UDF Demo</button>
            </div>
            <!-- NEW: UNION -->
            <div class="concept-card" style="border-left: 4px solid #06b6d4;">
                <div class="concept-title">1️⃣6️⃣ UNION / UNION ALL</div>
                <div class="concept-desc">Combine result sets from multiple tables</div>
                <button class="btn btn-sm btn-primary" onclick="demoUnion()">▶ Run UNION Demo</button>
            </div>
            <!-- NEW: EXISTS -->
            <div class="concept-card" style="border-left: 4px solid #10b981;">
                <div class="concept-title">1️⃣7️⃣ EXISTS / NOT EXISTS</div>
                <div class="concept-desc">Correlated subquery existence checks</div>
                <button class="btn btn-sm btn-primary" onclick="demoExists()">▶ Run EXISTS Demo</button>
            </div>
            <!-- NEW: CROSS JOIN -->
            <div class="concept-card" style="border-left: 4px solid #f97316;">
                <div class="concept-title">1️⃣8️⃣ CROSS JOIN</div>
                <div class="concept-desc">Cartesian product: Employee × Project grid</div>
                <button class="btn btn-sm btn-primary" onclick="demoCrossJoin()">▶ Run CROSS JOIN Demo</button>
            </div>
            <!-- NEW: ANY/ALL -->
            <div class="concept-card" style="border-left: 4px solid #6366f1;">
                <div class="concept-title">1️⃣9️⃣ ANY / ALL Operators</div>
                <div class="concept-desc">Compare against sets of values</div>
                <button class="btn btn-sm btn-primary" onclick="demoAnyAll()">▶ Run ANY/ALL Demo</button>
            </div>
            <!-- NEW: String Functions -->
            <div class="concept-card" style="border-left: 4px solid #84cc16;">
                <div class="concept-title">2️⃣0️⃣ String Functions</div>
                <div class="concept-desc">CONCAT, UPPER, LOWER, SUBSTRING, REVERSE, LPAD</div>
                <button class="btn btn-sm btn-primary" onclick="demoStringFunctions()">▶ Run Demo</button>
            </div>
            <!-- NEW: ALTER TABLE -->
            <div class="concept-card" style="border-left: 4px solid #a855f7;">
                <div class="concept-title">2️⃣1️⃣ ALTER TABLE (DDL)</div>
                <div class="concept-desc">ADD COLUMN, MODIFY COLUMN on Employee & Project</div>
                <button class="btn btn-sm btn-primary" onclick="demoAlterTable()">▶ View ALTER Demo</button>
            </div>
            <!-- NEW: DCL -->
            <div class="concept-card" style="border-left: 4px solid #ef4444;">
                <div class="concept-title">2️⃣2️⃣ DCL (GRANT / REVOKE)</div>
                <div class="concept-desc">Data Control Language for role-based access</div>
                <button class="btn btn-sm btn-primary" onclick="demoDCL()">▶ View DCL Demo</button>
            </div>
            <!-- NEW: Audit Log -->
            <div class="concept-card" style="border-left: 4px solid #0ea5e9;">
                <div class="concept-title">2️⃣3️⃣ Audit Trail (JSON Logging)</div>
                <div class="concept-desc">Trigger-based change tracking with JSON_OBJECT</div>
                <button class="btn btn-sm btn-primary" onclick="demoAuditLog()">▶ View Audit Log</button>
            </div>
            <!-- NEW: Derived Tables -->
            <div class="concept-card" style="border-left: 4px solid #14b8a6;">
                <div class="concept-title">2️⃣4️⃣ Derived Tables</div>
                <div class="concept-desc">Subqueries in FROM clause as virtual tables</div>
                <button class="btn btn-sm btn-secondary" onclick="showDerivedTablesDemo()">View Example</button>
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
    showModal('Database Views (13 Total)', `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div class="concept-card"><div class="concept-title">v_project_summary</div><div class="concept-desc">Project + client + costs</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_project_summary;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_material_stock_status</div><div class="concept-desc">Stock alerts with CASE</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_material_stock_status;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_employee_payroll</div><div class="concept-desc">Payroll aggregation</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_employee_payroll;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_attendance_summary</div><div class="concept-desc">IFNULL + NULLIF + CASE</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_attendance_summary;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_absent_today</div><div class="concept-desc">NOT EXISTS pattern</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_absent_today;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_daily_attendance_report</div><div class="concept-desc">Date aggregation</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_daily_attendance_report;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_employee_workload</div><div class="concept-desc">GROUP_CONCAT</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_employee_workload;')">Query</button></div>
        <div class="concept-card"><div class="concept-title">v_project_team</div><div class="concept-desc">CONCAT + GROUP_CONCAT</div>
            <button class="btn btn-sm btn-primary" onclick="setQuery('SELECT * FROM v_project_team;')">Query</button></div>
        </div>
    `);
}

function showProceduresDemo() {
    showModal('Stored Procedures (13 Total)', `
        <div style="max-height:500px;overflow-y:auto;">
        <div class="concept-card"><div class="concept-title">sp_get_project_details</div><div class="concept-desc">IN/OUT params, budget breakdown</div></div>
        <div class="concept-card"><div class="concept-title">sp_assign_employee</div><div class="concept-desc">Validation + error handling</div></div>
        <div class="concept-card"><div class="concept-title">sp_low_stock_report</div><div class="concept-desc">CASE + LEFT JOIN</div></div>
        <div class="concept-card"><div class="concept-title">sp_monthly_payroll</div><div class="concept-desc">IN/OUT + GROUP BY + HAVING</div></div>
        <div class="concept-card"><div class="concept-title">sp_transaction_demo</div><div class="concept-desc">SAVEPOINT + ROLLBACK</div></div>
        <div class="concept-card" style="border-left:3px solid #ec4899;"><div class="concept-title">sp_batch_payroll_process 🆕</div><div class="concept-desc">CURSOR + FETCH + LOOP</div></div>
        <div class="concept-card" style="border-left:3px solid #8b5cf6;"><div class="concept-title">sp_attendance_report 🆕</div><div class="concept-desc">CTE (WITH clause)</div></div>
        <div class="concept-card" style="border-left:3px solid #06b6d4;"><div class="concept-title">sp_combined_report 🆕</div><div class="concept-desc">UNION ALL + Derived Table</div></div>
        <div class="concept-card" style="border-left:3px solid #10b981;"><div class="concept-title">sp_absent_employees 🆕</div><div class="concept-desc">NOT EXISTS</div></div>
        <div class="concept-card" style="border-left:3px solid #6366f1;"><div class="concept-title">sp_any_all_demo 🆕</div><div class="concept-desc">ANY / ALL operators</div></div>
        <div class="concept-card" style="border-left:3px solid #84cc16;"><div class="concept-title">sp_string_functions_demo 🆕</div><div class="concept-desc">CONCAT, UPPER, REVERSE, LPAD</div></div>
        <div class="concept-card" style="border-left:3px solid #14b8a6;"><div class="concept-title">sp_audit_summary 🆕</div><div class="concept-desc">Derived Tables (subquery in FROM)</div></div>
        <div class="concept-card" style="border-left:3px solid #f97316;"><div class="concept-title">sp_attendance_grid 🆕</div><div class="concept-desc">CROSS JOIN + CTE</div></div>
        </div>
    `);
}

function showTriggersDemo() {
    showModal('Database Triggers (11 Total)', `
        <div style="max-height:500px;overflow-y:auto;">
        <div class="concept-card"><div class="concept-title">1. trg_prevent_negative_stock <span class="badge badge-warning">BEFORE INSERT</span></div><div class="concept-desc">SIGNAL SQLSTATE for stock validation</div></div>
        <div class="concept-card"><div class="concept-title">2. trg_update_stock_after_usage <span class="badge badge-info">AFTER INSERT</span></div><div class="concept-desc">Auto stock reduction</div></div>
        <div class="concept-card"><div class="concept-title">3. trg_calc_payroll <span class="badge badge-info">AFTER INSERT</span></div><div class="concept-desc">Auto payroll with gross/deduction/net</div></div>
        <div class="concept-card"><div class="concept-title">4. trg_validate_project_dates <span class="badge badge-warning">BEFORE INSERT</span></div><div class="concept-desc">Date validation</div></div>
        <div class="concept-card"><div class="concept-title">5. trg_validate_project_dates_update <span class="badge badge-warning">BEFORE UPDATE</span></div><div class="concept-desc">Date validation on update</div></div>
        <div class="concept-card"><div class="concept-title">6. trg_recalc_payroll_on_update <span class="badge badge-info">AFTER UPDATE</span></div><div class="concept-desc">Payroll recalculation</div></div>
        <div class="concept-card" style="border-left:3px solid #0ea5e9;"><div class="concept-title">7. trg_audit_attendance_insert 🆕 <span class="badge badge-info">AFTER INSERT</span></div><div class="concept-desc">JSON audit log for attendance</div></div>
        <div class="concept-card" style="border-left:3px solid #0ea5e9;"><div class="concept-title">8. trg_audit_attendance_update 🆕 <span class="badge badge-info">AFTER UPDATE</span></div><div class="concept-desc">Old/new values tracking</div></div>
        <div class="concept-card" style="border-left:3px solid #0ea5e9;"><div class="concept-title">9. trg_audit_attendance_delete 🆕 <span class="badge badge-danger">AFTER DELETE</span></div><div class="concept-desc">Delete tracking</div></div>
        <div class="concept-card" style="border-left:3px solid #0ea5e9;"><div class="concept-title">10. trg_audit_employee_update 🆕 <span class="badge badge-info">AFTER UPDATE</span></div><div class="concept-desc">Employee change tracking</div></div>
        <div class="concept-card" style="border-left:3px solid #0ea5e9;"><div class="concept-title">11. trg_audit_material_usage 🆕 <span class="badge badge-info">AFTER INSERT</span></div><div class="concept-desc">Material usage tracking</div></div>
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

// =====================================================
// NEW CONCEPT DEMO FUNCTIONS
// =====================================================
async function demoCTE() {
    showModal('CTE Demo — WITH Clause', '<div id="demoContent"><div class="loading">Running CTE query...</div></div>');
    try {
        const r = await apiCall('/sql/cte-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">Query</div>
            <pre class="sql-output">WITH emp_stats AS (
    SELECT e.emp_id, e.name, e.role, COUNT(a.attendance_id) AS days,
        COALESCE(SUM(a.hours_worked),0) AS hours
    FROM Employee e LEFT JOIN Attendance a ON e.emp_id = a.emp_id
    GROUP BY e.emp_id, e.name, e.role
), ranked AS (
    SELECT *, RANK() OVER (ORDER BY hours DESC) AS hrs_rank FROM emp_stats
)
SELECT * FROM ranked ORDER BY hrs_rank;</pre></div>
            <div class="concept-card"><div class="concept-title">Results</div>${renderResultTable(r.data)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoCursor() {
    showModal('CURSOR Demo — Batch Payroll', '<div id="demoContent"><div class="loading">Running cursor...</div></div>');
    try {
        const r = await apiCall('/sql/cursor-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">CURSOR Code</div>
            <pre class="sql-output">DECLARE emp_cursor CURSOR FOR
    SELECT DISTINCT e.emp_id, e.name, e.hourly_rate
    FROM Employee e INNER JOIN Attendance a ON e.emp_id = a.emp_id;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;
OPEN emp_cursor;
emp_loop: LOOP
    FETCH emp_cursor INTO v_emp_id, v_emp_name, v_hourly_rate;
    IF v_done = 1 THEN LEAVE emp_loop; END IF;
    -- process each employee...
END LOOP;
CLOSE emp_cursor;</pre></div>
            <div class="concept-card"><div class="concept-title">Results</div>${renderResultTable(r.data)}
            ${r.outParams ? '<p><strong>OUT params:</strong> Processed='+r.outParams.processed+', Total=₹'+Number(r.outParams.total||0).toLocaleString()+'</p>':''}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoUDF() {
    showModal('User-Defined Functions', '<div id="demoContent"><div class="loading">Running UDFs...</div></div>');
    try {
        const r = await apiCall('/sql/udf-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">Functions Used</div>
            <pre class="sql-output">fn_calc_gross_pay(rate, hours, overtime) → DECIMAL
fn_employee_label(emp_id) → VARCHAR  
fn_format_inr(amount) → VARCHAR
fn_attendance_percentage(emp_id, month, year) → DECIMAL
fn_project_health_score(project_id) → INT</pre></div>
            <div class="concept-card"><div class="concept-title">Results</div>${renderResultTable(r.data)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoUnion() {
    showModal('UNION ALL Demo', '<div id="demoContent"><div class="loading">Running UNION...</div></div>');
    try {
        const r = await apiCall('/sql/union-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">Query</div>
            <pre class="sql-output">SELECT 'PROJECT' AS type, project_name, CAST(budget AS CHAR) FROM Project
UNION ALL
SELECT 'EMPLOYEE', name, CAST(hourly_rate AS CHAR) FROM Employee
UNION ALL
SELECT 'MATERIAL', name, CAST(current_stock AS CHAR) FROM Material;</pre></div>
            <div class="concept-card"><div class="concept-title">Combined Results</div>${renderResultTable(r.data)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoExists() {
    showModal('EXISTS / NOT EXISTS', '<div id="demoContent"><div class="loading">Running...</div></div>');
    try {
        const r = await apiCall('/sql/exists-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">EXISTS — Employees WITH attendance</div>
            <pre class="sql-output">SELECT ... FROM Employee e WHERE EXISTS (SELECT 1 FROM Attendance a WHERE a.emp_id = e.emp_id)</pre>
            ${renderResultTable(r.withAttendance)}</div>
            <div class="concept-card"><div class="concept-title">NOT EXISTS — Employees WITHOUT attendance</div>
            <pre class="sql-output">SELECT ... FROM Employee e WHERE NOT EXISTS (SELECT 1 FROM Attendance a WHERE a.emp_id = e.emp_id)</pre>
            ${renderResultTable(r.withoutAttendance)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoCrossJoin() {
    showModal('CROSS JOIN Demo', '<div id="demoContent"><div class="loading">Running...</div></div>');
    try {
        const r = await apiCall('/sql/cross-join-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">CROSS JOIN — Employee × Project Matrix</div>
            <pre class="sql-output">SELECT e.name, p.project_name, 
    CASE WHEN pa.emp_id IS NOT NULL THEN 'Assigned' ELSE 'Not Assigned' END
FROM Employee e CROSS JOIN Project p
LEFT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id AND p.project_id = pa.project_id</pre>
            ${renderResultTable(r.data)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoAnyAll() {
    showModal('ANY / ALL Operators', '<div id="demoContent"><div class="loading">Running...</div></div>');
    try {
        const r = await apiCall('/sql/any-all-demo');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">> ANY — Earns more than ANY Worker</div>
            <pre class="sql-output">WHERE hourly_rate > ANY (SELECT hourly_rate FROM Employee WHERE role='Worker')</pre>
            ${renderResultTable(r.anyResult)}</div>
            <div class="concept-card"><div class="concept-title">> ALL — Earns more than ALL Workers</div>
            <pre class="sql-output">WHERE hourly_rate > ALL (SELECT hourly_rate FROM Employee WHERE role='Worker')</pre>
            ${renderResultTable(r.allResult)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoStringFunctions() {
    showModal('String Functions', '<div id="demoContent"><div class="loading">Running...</div></div>');
    try {
        const r = await apiCall('/sql/string-functions');
        document.getElementById('demoContent').innerHTML = `
            <div class="concept-card"><div class="concept-title">Functions Used</div>
            <pre class="sql-output">UPPER(name), LOWER(name), LENGTH(name), REVERSE(name),
SUBSTRING(name, 1, LOCATE(' ', name)-1) AS first_name,
CONCAT(LPAD(emp_id,5,'0'), '-', UPPER(SUBSTRING(role,1,3))) AS emp_code</pre></div>
            <div class="concept-card"><div class="concept-title">Results</div>${renderResultTable(r.data)}</div>`;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoAlterTable() {
    showModal('ALTER TABLE Demo', '<div id="demoContent"><div class="loading">Loading...</div></div>');
    try {
        const r = await apiCall('/sql/alter-table-demo');
        let html = '<div class="concept-card"><div class="concept-title">ALTER Statements Executed</div>';
        if (r.alterStatements) r.alterStatements.forEach(s => { html += `<pre class="sql-output">${s}</pre>`; });
        html += '</div>';
        if (r.employeeColumns) html += '<div class="concept-card"><div class="concept-title">Employee Table (after ALTER)</div>'+renderResultTable(r.employeeColumns)+'</div>';
        if (r.projectColumns) html += '<div class="concept-card"><div class="concept-title">Project Table (after ALTER)</div>'+renderResultTable(r.projectColumns)+'</div>';
        document.getElementById('demoContent').innerHTML = html;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoDCL() {
    showModal('DCL — GRANT / REVOKE', '<div id="demoContent"><div class="loading">Loading...</div></div>');
    try {
        const r = await apiCall('/sql/dcl-demo');
        let html = '<div class="concept-card"><div class="concept-title">Data Control Language Commands</div><div class="concept-desc">'+r.note+'</div></div>';
        r.concepts.forEach(c => {
            html += `<div class="concept-card"><pre class="sql-output">${c.command}</pre><div class="concept-desc">${c.description}</div></div>`;
        });
        document.getElementById('demoContent').innerHTML = html;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

async function demoAuditLog() {
    showModal('Audit Trail — JSON Logging', '<div id="demoContent"><div class="loading">Loading audit log...</div></div>');
    try {
        const r = await apiCall('/sql/audit-log');
        let html = '';
        if (r.summary && r.summary.length > 0) {
            html += '<div class="concept-card"><div class="concept-title">Audit Summary (Derived Table)</div>'+renderResultTable(r.summary)+'</div>';
        }
        if (r.data && r.data.length > 0) {
            html += '<div class="concept-card"><div class="concept-title">Recent Audit Entries</div><div style="max-height:300px;overflow-y:auto;">'+renderResultTable(r.data)+'</div></div>';
        } else {
            html += '<div class="concept-card"><div class="concept-desc">No audit entries yet. Mark attendance or update records to generate audit trail.</div></div>';
        }
        html += '<div class="concept-card"><div class="concept-title">Trigger Code</div><pre class="sql-output">CREATE TRIGGER trg_audit_attendance_insert\nAFTER INSERT ON Attendance FOR EACH ROW\nBEGIN\n    INSERT INTO Audit_Log (table_name, operation, record_id, new_values, description)\n    VALUES (\'Attendance\', \'INSERT\', NEW.attendance_id,\n        JSON_OBJECT(\'emp_id\', NEW.emp_id, \'date\', NEW.date, ...),\n        CONCAT(\'Attendance marked for emp_id=\', NEW.emp_id));\nEND;</pre></div>';
        document.getElementById('demoContent').innerHTML = html;
    } catch(e) { document.getElementById('demoContent').innerHTML = '<p class="text-danger">Error: '+e.message+'</p>'; }
}

function showDerivedTablesDemo() {
    showModal('Derived Tables (Subquery in FROM)', `
        <div class="concept-card"><div class="concept-title">Concept</div>
        <div class="concept-desc">A derived table is a subquery in the FROM clause that acts as a virtual table.</div></div>
        <div class="concept-card"><div class="concept-title">Example</div>
        <pre class="sql-output">SELECT stats.table_name, stats.total_ops, stats.inserts
FROM (
    SELECT table_name, COUNT(*) AS total_ops,
        SUM(CASE WHEN operation='INSERT' THEN 1 ELSE 0 END) AS inserts,
        SUM(CASE WHEN operation='UPDATE' THEN 1 ELSE 0 END) AS updates
    FROM Audit_Log GROUP BY table_name
) AS stats   -- ← This is the Derived Table
ORDER BY stats.total_ops DESC;</pre>
        <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT stats.table_name, stats.total_ops
FROM (SELECT table_name, COUNT(*) AS total_ops FROM Audit_Log GROUP BY table_name) AS stats
ORDER BY stats.total_ops DESC;\`)">Try It</button></div>
        <div class="concept-card"><div class="concept-title">Another Example</div>
        <pre class="sql-output">SELECT role, avg_rate, emp_count FROM (
    SELECT role, ROUND(AVG(hourly_rate),2) AS avg_rate, COUNT(*) AS emp_count
    FROM Employee GROUP BY role
) AS role_stats WHERE emp_count > 1;</pre>
        <button class="btn btn-sm btn-primary" onclick="setQuery(\`SELECT role, avg_rate, emp_count FROM (
    SELECT role, ROUND(AVG(hourly_rate),2) AS avg_rate, COUNT(*) AS emp_count
    FROM Employee GROUP BY role
) AS role_stats WHERE emp_count > 1;\`)">Try It</button></div>
    `);
}