USE construction_db;

-- =====================================================
-- VIEW 1: Project Summary View
-- Purpose: Combines project, client, and employee data
-- Demonstrates: INNER JOIN, LEFT JOIN, Aggregate functions
-- =====================================================
DROP VIEW IF EXISTS v_project_summary;

CREATE VIEW v_project_summary AS
SELECT 
    p.project_id,
    p.project_name,
    c.name AS client_name,
    c.email AS client_email,
    p.budget,
    p.start_date,
    p.end_date,
    p.status,
    DATEDIFF(p.end_date, CURDATE()) AS days_remaining,
    COUNT(DISTINCT pa.emp_id) AS total_employees,
    COUNT(DISTINCT mu.material_id) AS materials_used,
    COALESCE(SUM(mu.quantity_used * m.unit_price), 0) AS material_cost
FROM Project p
INNER JOIN Client c ON p.client_id = c.client_id
LEFT JOIN Project_Assignment pa ON p.project_id = pa.project_id
LEFT JOIN Material_Usage mu ON p.project_id = mu.project_id
LEFT JOIN Material m ON mu.material_id = m.material_id
GROUP BY p.project_id, c.name, c.email, p.budget, p.start_date, p.end_date, p.status
ORDER BY p.project_id DESC;


-- =====================================================
-- VIEW 2: Material Stock Status View
-- Purpose: Shows materials with stock alerts and value
-- Demonstrates: Calculated columns, Conditional logic
-- =====================================================
DROP VIEW IF EXISTS v_material_stock_status;

CREATE VIEW v_material_stock_status AS
SELECT 
    material_id,
    name,
    unit,
    current_stock,
    reorder_level,
    unit_price,
    (current_stock * unit_price) AS total_value,
    CASE 
        WHEN current_stock = 0 THEN 'Out of Stock'
        WHEN current_stock <= reorder_level THEN 'Low Stock'
        WHEN current_stock <= (reorder_level * 2) THEN 'Adequate'
        ELSE 'Well Stocked'
    END AS stock_status,
    CASE 
        WHEN current_stock <= reorder_level THEN 'danger'
        WHEN current_stock <= (reorder_level * 2) THEN 'warning'
        ELSE 'success'
    END AS status_color,
    (reorder_level - current_stock) AS shortage_quantity
FROM Material
ORDER BY 
    CASE 
        WHEN current_stock = 0 THEN 1
        WHEN current_stock <= reorder_level THEN 2
        ELSE 3
    END,
    name;


-- =====================================================
-- VIEW 3: Employee Payroll Summary View
-- Purpose: Monthly payroll summary with employee details
-- Demonstrates: Date functions, Multiple joins, Aggregation
-- =====================================================
DROP VIEW IF EXISTS v_employee_payroll_summary;

CREATE VIEW v_employee_payroll_summary AS
SELECT 
    e.emp_id,
    e.name AS employee_name,
    e.role,
    e.hourly_rate,
    YEAR(p.pay_date) AS pay_year,
    MONTH(p.pay_date) AS pay_month,
    MONTHNAME(p.pay_date) AS month_name,
    COUNT(DISTINCT p.pay_date) AS days_paid,
    SUM(p.hours_regular) AS total_regular_hours,
    SUM(p.hours_overtime) AS total_overtime_hours,
    SUM(p.total_amount) AS total_earnings,
    AVG(p.total_amount) AS avg_daily_earnings,
    p.payment_status
FROM Employee e
INNER JOIN Payroll p ON e.emp_id = p.emp_id
GROUP BY e.emp_id, e.name, e.role, e.hourly_rate, 
         YEAR(p.pay_date), MONTH(p.pay_date), 
         MONTHNAME(p.pay_date), p.payment_status
ORDER BY pay_year DESC, pay_month DESC, total_earnings DESC;


-- =====================================================
-- VIEW 4: Low Stock Alert View
-- Purpose: Quick view of materials that need reordering
-- Demonstrates: Filtered view, Calculated fields
-- =====================================================
DROP VIEW IF EXISTS v_low_stock_alert;

CREATE VIEW v_low_stock_alert AS
SELECT 
    m.material_id,
    m.name AS material_name,
    m.unit,
    m.current_stock,
    m.reorder_level,
    (m.reorder_level - m.current_stock) AS quantity_to_order,
    m.unit_price,
    ((m.reorder_level - m.current_stock) * m.unit_price) AS estimated_cost,
    s.company_name AS preferred_supplier,
    s.contact_person,
    s.phone AS supplier_phone
FROM Material m
LEFT JOIN Material_Supply ms ON m.material_id = ms.material_id
LEFT JOIN Supplier s ON ms.supplier_id = s.supplier_id
WHERE m.current_stock <= m.reorder_level
ORDER BY (m.reorder_level - m.current_stock) DESC;


-- =====================================================
-- VIEW 5: Project Budget Overview
-- Purpose: Compare budget vs actual spending
-- Demonstrates: Complex joins with aggregation
-- =====================================================
DROP VIEW IF EXISTS v_project_budget_overview;

CREATE VIEW v_project_budget_overview AS
SELECT 
    p.project_id,
    p.project_name,
    p.budget AS total_budget,
    COALESCE(SUM(mu.quantity_used * m.unit_price), 0) AS material_cost,
    COALESCE(
        (SELECT SUM(py.total_amount) 
         FROM Payroll py 
         JOIN Attendance a ON py.emp_id = a.emp_id AND py.pay_date = a.date
         WHERE a.project_id = p.project_id), 
        0
    ) AS labor_cost,
    COALESCE(SUM(mu.quantity_used * m.unit_price), 0) + 
    COALESCE(
        (SELECT SUM(py.total_amount) 
         FROM Payroll py 
         JOIN Attendance a ON py.emp_id = a.emp_id AND py.pay_date = a.date
         WHERE a.project_id = p.project_id), 
        0
    ) AS total_spent,
    p.budget - (
        COALESCE(SUM(mu.quantity_used * m.unit_price), 0) + 
        COALESCE(
            (SELECT SUM(py.total_amount) 
             FROM Payroll py 
             JOIN Attendance a ON py.emp_id = a.emp_id AND py.pay_date = a.date
             WHERE a.project_id = p.project_id), 
            0
        )
    ) AS remaining_budget,
    ROUND(
        ((
            COALESCE(SUM(mu.quantity_used * m.unit_price), 0) + 
            COALESCE(
                (SELECT SUM(py.total_amount) 
                 FROM Payroll py 
                 JOIN Attendance a ON py.emp_id = a.emp_id AND py.pay_date = a.date
                 WHERE a.project_id = p.project_id), 
                0
            )
        ) * 100.0) / NULLIF(p.budget, 0),
        1
    ) AS budget_utilized_percent
FROM Project p
LEFT JOIN Material_Usage mu ON p.project_id = mu.project_id
LEFT JOIN Material m ON mu.material_id = m.material_id
GROUP BY p.project_id, p.project_name, p.budget
ORDER BY budget_utilized_percent DESC;


-- =====================================================
-- VIEW 6: Employee Workload View
-- Purpose: Shows how many projects each employee is assigned to
-- Demonstrates: COUNT with DISTINCT, Multiple joins
-- =====================================================
DROP VIEW IF EXISTS v_employee_workload;

CREATE VIEW v_employee_workload AS
SELECT 
    e.emp_id,
    e.name AS employee_name,
    e.role,
    COUNT(DISTINCT pa.project_id) AS project_count,
    COUNT(DISTINCT a.date) AS days_worked_this_month,
    SUM(a.hours_worked) AS total_hours_this_month,
    GROUP_CONCAT(DISTINCT p.project_name ORDER BY p.project_name SEPARATOR ', ') AS assigned_projects
FROM Employee e
LEFT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id
LEFT JOIN Project p ON pa.project_id = p.project_id
LEFT JOIN Attendance a ON e.emp_id = a.emp_id AND MONTH(a.date) = MONTH(CURDATE())
GROUP BY e.emp_id, e.name, e.role
ORDER BY project_count DESC, total_hours_this_month DESC;


-- =====================================================
-- VIEW 7: Daily Attendance Report View
-- Purpose: Consolidated attendance report by date
-- Demonstrates: Date functions, Multiple joins
-- =====================================================
DROP VIEW IF EXISTS v_daily_attendance_report;

CREATE VIEW v_daily_attendance_report AS
SELECT 
    a.date,
    DAYNAME(a.date) AS day_of_week,
    COUNT(DISTINCT a.emp_id) AS employees_present,
    SUM(a.hours_worked) AS total_regular_hours,
    SUM(a.overtime_hours) AS total_overtime_hours,
    ROUND(AVG(a.hours_worked), 1) AS avg_hours_per_employee,
    COUNT(DISTINCT a.project_id) AS active_projects,
    SUM(a.hours_worked * e.hourly_rate) AS regular_pay,
    SUM(a.overtime_hours * e.hourly_rate * 1.5) AS overtime_pay,
    SUM(a.hours_worked * e.hourly_rate) + SUM(a.overtime_hours * e.hourly_rate * 1.5) AS total_payroll
FROM Attendance a
JOIN Employee e ON a.emp_id = e.emp_id
GROUP BY a.date, DAYNAME(a.date)
ORDER BY a.date DESC;


-- =====================================================
-- VIEW 8: Supplier Material Catalog View
-- Purpose: Shows which supplier provides which materials
-- Demonstrates: INNER JOIN with pricing info
-- =====================================================
DROP VIEW IF EXISTS v_supplier_material_catalog;

CREATE VIEW v_supplier_material_catalog AS
SELECT 
    s.supplier_id,
    s.company_name,
    s.contact_person,
    s.phone,
    s.email,
    m.material_id,
    m.name AS material_name,
    m.unit,
    ms.price_per_unit,
    ms.lead_time_days,
    (ms.price_per_unit * 100) AS price_per_100_units
FROM Supplier s
INNER JOIN Material_Supply ms ON s.supplier_id = ms.supplier_id
INNER JOIN Material m ON ms.material_id = m.material_id
ORDER BY s.company_name, m.name;


-- =====================================================
-- VIEW 9: Project Team View
-- Purpose: Shows all team members for each project
-- Demonstrates: CONCAT, GROUP_CONCAT
-- =====================================================
DROP VIEW IF EXISTS v_project_team;

CREATE VIEW v_project_team AS
SELECT 
    p.project_id,
    p.project_name,
    COUNT(DISTINCT pa.emp_id) AS team_size,
    GROUP_CONCAT(
        DISTINCT 
        CONCAT(e.name, ' (', pa.role_in_project, ')') 
        ORDER BY e.name 
        SEPARATOR '; '
    ) AS team_members,
    SUM(e.hourly_rate) AS total_hourly_rate
FROM Project p
LEFT JOIN Project_Assignment pa ON p.project_id = pa.project_id
LEFT JOIN Employee e ON pa.emp_id = e.emp_id
GROUP BY p.project_id, p.project_name
ORDER BY team_size DESC;


-- =====================================================
-- VIEW 10: Monthly Material Consumption View
-- Purpose: Track material usage trends by month
-- Demonstrates: Date aggregation, SUM with GROUP BY
-- =====================================================
DROP VIEW IF EXISTS v_monthly_material_consumption;

CREATE VIEW v_monthly_material_consumption AS
SELECT 
    m.material_id,
    m.name AS material_name,
    m.unit,
    YEAR(mu.usage_date) AS usage_year,
    MONTH(mu.usage_date) AS usage_month,
    MONTHNAME(mu.usage_date) AS month_name,
    SUM(mu.quantity_used) AS total_quantity_used,
    SUM(mu.quantity_used * m.unit_price) AS total_cost,
    COUNT(DISTINCT mu.project_id) AS projects_supplied
FROM Material m
LEFT JOIN Material_Usage mu ON m.material_id = mu.material_id
WHERE mu.usage_date IS NOT NULL
GROUP BY m.material_id, m.name, m.unit, 
         YEAR(mu.usage_date), MONTH(mu.usage_date), MONTHNAME(mu.usage_date)
ORDER BY usage_year DESC, usage_month DESC, total_quantity_used DESC;


-- =====================================================
-- Display all created views
-- =====================================================
SELECT 
    TABLE_NAME AS view_name,
    TABLE_TYPE AS object_type
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'construction_db' 
  AND TABLE_TYPE = 'VIEW'
ORDER BY TABLE_NAME;

SELECT '✅ All views created successfully!' AS status;