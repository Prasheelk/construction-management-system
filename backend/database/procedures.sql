-- =====================================================
-- Construction Management System - Stored Procedures
-- Demonstrates: IN/OUT params, CURSOR, CTE, UNION,
--   EXISTS, CROSS JOIN, ANY/ALL, Derived Tables
-- =====================================================
USE construction_db;
DELIMITER //

-- Procedure 1: Get project details
DROP PROCEDURE IF EXISTS sp_get_project_details//
CREATE PROCEDURE sp_get_project_details(
    IN p_project_id INT, OUT p_total_employees INT,
    OUT p_material_cost DECIMAL(15,2), OUT p_labor_cost DECIMAL(15,2)
)
BEGIN
    SELECT COUNT(DISTINCT emp_id) INTO p_total_employees FROM Project_Assignment WHERE project_id = p_project_id;
    SELECT COALESCE(SUM(mu.quantity_used * m.unit_price), 0) INTO p_material_cost
    FROM Material_Usage mu JOIN Material m ON mu.material_id = m.material_id WHERE mu.project_id = p_project_id;
    SELECT COALESCE(SUM(py.total_amount), 0) INTO p_labor_cost
    FROM Payroll py JOIN Attendance a ON py.emp_id = a.emp_id AND py.pay_date = a.date WHERE a.project_id = p_project_id;
    SELECT p.project_id, p.project_name, c.name AS client_name, p.budget, p.status, p.start_date, p.end_date,
        p_total_employees AS total_employees, p_material_cost AS material_cost, p_labor_cost AS labor_cost,
        (p_material_cost + p_labor_cost) AS total_spent, p.budget - (p_material_cost + p_labor_cost) AS remaining_budget,
        ROUND(((p_material_cost + p_labor_cost) / NULLIF(p.budget, 0)) * 100, 2) AS utilization_pct
    FROM Project p JOIN Client c ON p.client_id = c.client_id WHERE p.project_id = p_project_id;
END//

-- Procedure 2: Assign employee with validation
DROP PROCEDURE IF EXISTS sp_assign_employee//
CREATE PROCEDURE sp_assign_employee(IN p_project_id INT, IN p_emp_id INT, IN p_role VARCHAR(50), OUT p_status VARCHAR(100))
BEGIN
    DECLARE project_status VARCHAR(20);
    DECLARE already_assigned INT DEFAULT 0;
    SELECT status INTO project_status FROM Project WHERE project_id = p_project_id;
    IF project_status IS NULL THEN SET p_status = 'Error: Project not found';
    ELSEIF project_status = 'Completed' THEN SET p_status = 'Error: Cannot assign to a completed project';
    ELSE
        SELECT COUNT(*) INTO already_assigned FROM Project_Assignment WHERE project_id = p_project_id AND emp_id = p_emp_id;
        IF already_assigned > 0 THEN SET p_status = 'Error: Employee already assigned to this project';
        ELSE
            INSERT INTO Project_Assignment (project_id, emp_id, role_in_project) VALUES (p_project_id, p_emp_id, p_role);
            SET p_status = 'Success: Employee assigned successfully';
        END IF;
    END IF;
END//

-- Procedure 3: Low stock report
DROP PROCEDURE IF EXISTS sp_low_stock_report//
CREATE PROCEDURE sp_low_stock_report()
BEGIN
    SELECT m.material_id, m.name AS material_name, m.unit, m.current_stock, m.reorder_level,
        (m.reorder_level - m.current_stock) AS shortage_quantity,
        CASE WHEN m.current_stock = 0 THEN 'OUT OF STOCK' WHEN m.current_stock <= m.reorder_level * 0.5 THEN 'CRITICAL' ELSE 'LOW' END AS alert_level,
        s.company_name AS preferred_supplier, ms.price_per_unit AS supplier_price, ms.lead_time_days,
        (m.reorder_level - m.current_stock) * COALESCE(ms.price_per_unit, m.unit_price) AS estimated_reorder_cost
    FROM Material m LEFT JOIN Material_Supply ms ON m.material_id = ms.material_id
    LEFT JOIN Supplier s ON ms.supplier_id = s.supplier_id
    WHERE m.current_stock <= m.reorder_level
    ORDER BY CASE WHEN m.current_stock = 0 THEN 1 WHEN m.current_stock <= m.reorder_level * 0.5 THEN 2 ELSE 3 END, shortage_quantity DESC;
END//

-- Procedure 4: Monthly payroll
DROP PROCEDURE IF EXISTS sp_monthly_payroll//
CREATE PROCEDURE sp_monthly_payroll(IN p_month INT, IN p_year INT, OUT p_total_payroll DECIMAL(15,2))
BEGIN
    SELECT COALESCE(SUM(py.total_amount), 0) INTO p_total_payroll FROM Payroll py
    WHERE MONTH(py.pay_date) = p_month AND YEAR(py.pay_date) = p_year;
    SELECT e.emp_id, e.name, e.role, e.hourly_rate, COUNT(DISTINCT a.date) AS days_worked,
        COALESCE(SUM(a.hours_worked), 0) AS total_regular_hours, COALESCE(SUM(a.overtime_hours), 0) AS total_overtime_hours,
        COALESCE(SUM(py.total_amount), 0) AS total_pay, py.payment_status
    FROM Employee e LEFT JOIN Attendance a ON e.emp_id = a.emp_id AND MONTH(a.date) = p_month AND YEAR(a.date) = p_year
    LEFT JOIN Payroll py ON e.emp_id = py.emp_id AND a.date = py.pay_date
    GROUP BY e.emp_id, e.name, e.role, e.hourly_rate, py.payment_status HAVING days_worked > 0 ORDER BY total_pay DESC;
END//

-- Procedure 5: Transaction demo
DROP PROCEDURE IF EXISTS sp_transaction_demo//
CREATE PROCEDURE sp_transaction_demo(IN p_action VARCHAR(20))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; SELECT 'Transaction ROLLED BACK due to error' AS result; END;
    IF p_action = 'commit' THEN
        START TRANSACTION; SAVEPOINT sp_before_usage;
        INSERT INTO Material_Usage (project_id, material_id, quantity_used) VALUES (1, 1, 5);
        COMMIT;
        SELECT 'Transaction COMMITTED successfully.' AS result, (SELECT current_stock FROM Material WHERE material_id = 1) AS cement_stock_after;
    ELSEIF p_action = 'rollback' THEN
        START TRANSACTION; SELECT current_stock INTO @stock_before FROM Material WHERE material_id = 1;
        SAVEPOINT sp_test; UPDATE Material SET current_stock = current_stock - 999999 WHERE material_id = 1;
        ROLLBACK TO SAVEPOINT sp_test; COMMIT;
        SELECT 'Transaction ROLLED BACK to savepoint.' AS result, @stock_before AS stock_unchanged;
    END IF;
END//

-- =====================================================
-- Procedure 6: CURSOR - Batch Payroll Processing
-- Demonstrates: DECLARE CURSOR, OPEN, FETCH, CLOSE, HANDLER
-- =====================================================
DROP PROCEDURE IF EXISTS sp_batch_payroll_process//
CREATE PROCEDURE sp_batch_payroll_process(IN p_month INT, IN p_year INT, OUT p_processed_count INT, OUT p_total_amount DECIMAL(15,2))
BEGIN
    DECLARE v_emp_id INT; DECLARE v_emp_name VARCHAR(100); DECLARE v_hourly_rate DECIMAL(10,2);
    DECLARE v_total_hours DECIMAL(8,2); DECLARE v_total_overtime DECIMAL(8,2);
    DECLARE v_done INT DEFAULT 0;
    DECLARE emp_cursor CURSOR FOR
        SELECT DISTINCT e.emp_id, e.name, e.hourly_rate FROM Employee e
        INNER JOIN Attendance a ON e.emp_id = a.emp_id WHERE MONTH(a.date) = p_month AND YEAR(a.date) = p_year;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;
    SET p_processed_count = 0; SET p_total_amount = 0;
    OPEN emp_cursor;
    emp_loop: LOOP
        FETCH emp_cursor INTO v_emp_id, v_emp_name, v_hourly_rate;
        IF v_done = 1 THEN LEAVE emp_loop; END IF;
        SELECT COALESCE(SUM(hours_worked), 0), COALESCE(SUM(overtime_hours), 0) INTO v_total_hours, v_total_overtime
        FROM Attendance WHERE emp_id = v_emp_id AND MONTH(date) = p_month AND YEAR(date) = p_year;
        SET p_processed_count = p_processed_count + 1;
        SET p_total_amount = p_total_amount + (v_total_hours * v_hourly_rate) + (v_total_overtime * v_hourly_rate * 1.5);
    END LOOP;
    CLOSE emp_cursor;
    SELECT p_processed_count AS employees_processed, p_total_amount AS total_payroll_amount,
           CONCAT('Batch processed for ', MONTHNAME(STR_TO_DATE(p_month, '%m')), ' ', p_year) AS summary;
END//

-- =====================================================
-- Procedure 7: CTE-based Attendance Report
-- =====================================================
DROP PROCEDURE IF EXISTS sp_attendance_report//
CREATE PROCEDURE sp_attendance_report(IN p_start_date DATE, IN p_end_date DATE)
BEGIN
    WITH daily_stats AS (
        SELECT a.date, COUNT(DISTINCT a.emp_id) AS present_count, SUM(a.hours_worked) AS total_hours,
            ROUND(AVG(a.hours_worked), 2) AS avg_hours
        FROM Attendance a WHERE a.date BETWEEN p_start_date AND p_end_date AND a.status = 'Present' GROUP BY a.date
    ),
    employee_summary AS (
        SELECT e.emp_id, e.name, e.role, COUNT(a.attendance_id) AS days_present, COALESCE(SUM(a.hours_worked), 0) AS total_hours
        FROM Employee e LEFT JOIN Attendance a ON e.emp_id = a.emp_id AND a.date BETWEEN p_start_date AND p_end_date AND a.status = 'Present'
        GROUP BY e.emp_id, e.name, e.role
    )
    SELECT es.emp_id, es.name, es.role, es.days_present, es.total_hours,
        CASE WHEN es.days_present = 0 THEN 'No Attendance'
             WHEN es.days_present >= DATEDIFF(p_end_date, p_start_date) * 0.8 THEN 'Excellent'
             WHEN es.days_present >= DATEDIFF(p_end_date, p_start_date) * 0.6 THEN 'Good' ELSE 'Needs Improvement' END AS attendance_rating
    FROM employee_summary es ORDER BY es.days_present DESC;
END//

-- =====================================================
-- Procedure 8: UNION ALL Combined Report
-- =====================================================
DROP PROCEDURE IF EXISTS sp_combined_report//
CREATE PROCEDURE sp_combined_report()
BEGIN
    SELECT * FROM (
        SELECT 'PROJECT' AS category, project_name AS name, CAST(budget AS CHAR) AS value, status AS detail
        FROM Project
        UNION ALL
        SELECT 'EMPLOYEE', name, CAST(hourly_rate AS CHAR), role FROM Employee
        UNION ALL
        SELECT 'MATERIAL', name, CAST(current_stock AS CHAR), unit FROM Material
    ) AS combined_data ORDER BY category, name;
END//

-- =====================================================
-- Procedure 9: NOT EXISTS - Absent employees
-- =====================================================
DROP PROCEDURE IF EXISTS sp_absent_employees//
CREATE PROCEDURE sp_absent_employees(IN p_date DATE)
BEGIN
    SELECT e.emp_id, e.name, e.role, e.department, e.contact, 'Absent' AS attendance_status
    FROM Employee e WHERE NOT EXISTS (SELECT 1 FROM Attendance a WHERE a.emp_id = e.emp_id AND a.date = p_date)
    ORDER BY e.name;
END//

-- =====================================================
-- Procedure 10: ANY/ALL Operator Demo
-- =====================================================
DROP PROCEDURE IF EXISTS sp_any_all_demo//
CREATE PROCEDURE sp_any_all_demo()
BEGIN
    SELECT 'Earns > ANY Worker' AS comparison, e.emp_id, e.name, e.role, e.hourly_rate
    FROM Employee e WHERE e.hourly_rate > ANY (SELECT hourly_rate FROM Employee WHERE role = 'Worker') AND e.role != 'Worker';
    SELECT 'Earns > ALL Workers' AS comparison, e.emp_id, e.name, e.role, e.hourly_rate
    FROM Employee e WHERE e.hourly_rate > ALL (SELECT hourly_rate FROM Employee WHERE role = 'Worker') AND e.role != 'Worker';
END//

-- =====================================================
-- Procedure 11: String Functions Demo
-- =====================================================
DROP PROCEDURE IF EXISTS sp_string_functions_demo//
CREATE PROCEDURE sp_string_functions_demo()
BEGIN
    SELECT emp_id, name, UPPER(name) AS upper_name, LOWER(name) AS lower_name, LENGTH(name) AS name_length,
        SUBSTRING(name, 1, LOCATE(' ', name) - 1) AS first_name, SUBSTRING(name, LOCATE(' ', name) + 1) AS last_name,
        REVERSE(name) AS reversed, CONCAT(LPAD(emp_id, 5, '0'), '-', UPPER(SUBSTRING(role, 1, 3))) AS emp_code,
        REPLACE(role, 'Engineer', 'Eng.') AS short_role
    FROM Employee ORDER BY emp_id;
END//

-- =====================================================
-- Procedure 12: Audit Summary (Derived Tables)
-- =====================================================
DROP PROCEDURE IF EXISTS sp_audit_summary//
CREATE PROCEDURE sp_audit_summary()
BEGIN
    SELECT stats.table_name, stats.total_ops, stats.inserts, stats.updates, stats.deletes, stats.last_change
    FROM (
        SELECT table_name, COUNT(*) AS total_ops,
            SUM(CASE WHEN operation='INSERT' THEN 1 ELSE 0 END) AS inserts,
            SUM(CASE WHEN operation='UPDATE' THEN 1 ELSE 0 END) AS updates,
            SUM(CASE WHEN operation='DELETE' THEN 1 ELSE 0 END) AS deletes,
            MAX(changed_at) AS last_change
        FROM Audit_Log GROUP BY table_name
    ) AS stats ORDER BY stats.total_ops DESC;
END//

-- =====================================================
-- Procedure 13: CROSS JOIN Attendance Grid
-- =====================================================
DROP PROCEDURE IF EXISTS sp_attendance_grid//
CREATE PROCEDURE sp_attendance_grid(IN p_start_date DATE, IN p_end_date DATE)
BEGIN
    WITH date_series AS (
        SELECT p_start_date + INTERVAL seq DAY AS grid_date FROM (
            SELECT 0 AS seq UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
            UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
        ) AS days WHERE p_start_date + INTERVAL seq DAY <= p_end_date
    )
    SELECT e.emp_id, e.name, e.role, d.grid_date, COALESCE(a.status, 'Not Marked') AS status,
        COALESCE(a.hours_worked, 0) AS hours_worked
    FROM Employee e CROSS JOIN date_series d
    LEFT JOIN Attendance a ON e.emp_id = a.emp_id AND a.date = d.grid_date
    ORDER BY e.name, d.grid_date;
END//

DELIMITER ;