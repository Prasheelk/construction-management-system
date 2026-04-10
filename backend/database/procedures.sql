-- =====================================================
-- Construction Management System - Stored Procedures
-- Demonstrates: IN/OUT parameters, validation, 
-- complex queries, error handling
-- =====================================================

USE construction_db;

DELIMITER //

-- =====================================================
-- Procedure 1: Get project details with budget utilization
-- Parameters: IN p_project_id, OUT total_employees,
--             OUT material_cost, OUT labor_cost
-- =====================================================
DROP PROCEDURE IF EXISTS sp_get_project_details//
CREATE PROCEDURE sp_get_project_details(
    IN p_project_id INT,
    OUT p_total_employees INT,
    OUT p_material_cost DECIMAL(15,2),
    OUT p_labor_cost DECIMAL(15,2)
)
BEGIN
    -- Get employee count
    SELECT COUNT(DISTINCT emp_id) INTO p_total_employees
    FROM Project_Assignment
    WHERE project_id = p_project_id;
    
    -- Get material cost
    SELECT COALESCE(SUM(mu.quantity_used * m.unit_price), 0) INTO p_material_cost
    FROM Material_Usage mu
    JOIN Material m ON mu.material_id = m.material_id
    WHERE mu.project_id = p_project_id;
    
    -- Get labor cost from payroll (attendance linked to project)
    SELECT COALESCE(SUM(py.total_amount), 0) INTO p_labor_cost
    FROM Payroll py
    JOIN Attendance a ON py.emp_id = a.emp_id AND py.pay_date = a.date
    WHERE a.project_id = p_project_id;
    
    -- Return detailed info
    SELECT 
        p.project_id,
        p.project_name,
        c.name AS client_name,
        p.budget,
        p.status,
        p.start_date,
        p.end_date,
        p_total_employees AS total_employees,
        p_material_cost AS material_cost,
        p_labor_cost AS labor_cost,
        (p_material_cost + p_labor_cost) AS total_spent,
        p.budget - (p_material_cost + p_labor_cost) AS remaining_budget,
        ROUND(((p_material_cost + p_labor_cost) / NULLIF(p.budget, 0)) * 100, 2) AS utilization_pct
    FROM Project p
    JOIN Client c ON p.client_id = c.client_id
    WHERE p.project_id = p_project_id;
END//

-- =====================================================
-- Procedure 2: Assign employee to project with validation
-- Validates: project not completed, no duplicate assignment
-- =====================================================
DROP PROCEDURE IF EXISTS sp_assign_employee//
CREATE PROCEDURE sp_assign_employee(
    IN p_project_id INT,
    IN p_emp_id INT,
    IN p_role VARCHAR(50),
    OUT p_status VARCHAR(100)
)
BEGIN
    DECLARE project_status VARCHAR(20);
    DECLARE already_assigned INT DEFAULT 0;
    
    -- Check project exists and get status
    SELECT status INTO project_status 
    FROM Project 
    WHERE project_id = p_project_id;
    
    IF project_status IS NULL THEN
        SET p_status = 'Error: Project not found';
    ELSEIF project_status = 'Completed' THEN
        SET p_status = 'Error: Cannot assign to a completed project';
    ELSE
        -- Check if already assigned
        SELECT COUNT(*) INTO already_assigned 
        FROM Project_Assignment 
        WHERE project_id = p_project_id AND emp_id = p_emp_id;
        
        IF already_assigned > 0 THEN
            SET p_status = 'Error: Employee already assigned to this project';
        ELSE
            INSERT INTO Project_Assignment (project_id, emp_id, role_in_project)
            VALUES (p_project_id, p_emp_id, p_role);
            SET p_status = 'Success: Employee assigned successfully';
        END IF;
    END IF;
END//

-- =====================================================
-- Procedure 3: Generate low stock report
-- Returns materials below reorder level with supplier info
-- =====================================================
DROP PROCEDURE IF EXISTS sp_low_stock_report//
CREATE PROCEDURE sp_low_stock_report()
BEGIN
    SELECT 
        m.material_id,
        m.name AS material_name,
        m.unit,
        m.current_stock,
        m.reorder_level,
        (m.reorder_level - m.current_stock) AS shortage_quantity,
        CASE 
            WHEN m.current_stock = 0 THEN 'OUT OF STOCK'
            WHEN m.current_stock <= m.reorder_level * 0.5 THEN 'CRITICAL'
            ELSE 'LOW'
        END AS alert_level,
        s.company_name AS preferred_supplier,
        ms.price_per_unit AS supplier_price,
        ms.lead_time_days,
        (m.reorder_level - m.current_stock) * COALESCE(ms.price_per_unit, m.unit_price) AS estimated_reorder_cost
    FROM Material m
    LEFT JOIN Material_Supply ms ON m.material_id = ms.material_id
    LEFT JOIN Supplier s ON ms.supplier_id = s.supplier_id
    WHERE m.current_stock <= m.reorder_level
    ORDER BY 
        CASE 
            WHEN m.current_stock = 0 THEN 1
            WHEN m.current_stock <= m.reorder_level * 0.5 THEN 2
            ELSE 3
        END,
        shortage_quantity DESC;
END//

-- =====================================================
-- Procedure 4: Monthly payroll summary with filtering
-- IN parameters: month, year
-- Calculates: days worked, total hours, pay, tax estimate
-- =====================================================
DROP PROCEDURE IF EXISTS sp_monthly_payroll//
CREATE PROCEDURE sp_monthly_payroll(
    IN p_month INT, 
    IN p_year INT,
    OUT p_total_payroll DECIMAL(15,2)
)
BEGIN
    -- Calculate total payroll
    SELECT COALESCE(SUM(py.total_amount), 0) INTO p_total_payroll
    FROM Payroll py
    WHERE MONTH(py.pay_date) = p_month AND YEAR(py.pay_date) = p_year;
    
    -- Return detailed breakdown
    SELECT 
        e.emp_id,
        e.name,
        e.role,
        e.hourly_rate,
        COUNT(DISTINCT a.date) AS days_worked,
        COALESCE(SUM(a.hours_worked), 0) AS total_regular_hours,
        COALESCE(SUM(a.overtime_hours), 0) AS total_overtime_hours,
        COALESCE(SUM(py.total_amount), 0) AS total_pay,
        py.payment_status
    FROM Employee e
    LEFT JOIN Attendance a ON e.emp_id = a.emp_id 
        AND MONTH(a.date) = p_month AND YEAR(a.date) = p_year
    LEFT JOIN Payroll py ON e.emp_id = py.emp_id AND a.date = py.pay_date
    GROUP BY e.emp_id, e.name, e.role, e.hourly_rate, py.payment_status
    HAVING days_worked > 0
    ORDER BY total_pay DESC;
END//

-- =====================================================
-- Procedure 5: Transaction demo - Transfer budget
-- Demonstrates: SAVEPOINT, ROLLBACK, COMMIT
-- =====================================================
DROP PROCEDURE IF EXISTS sp_transaction_demo//
CREATE PROCEDURE sp_transaction_demo(
    IN p_action VARCHAR(20)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SELECT 'Transaction ROLLED BACK due to error' AS result;
    END;
    
    IF p_action = 'commit' THEN
        START TRANSACTION;
        
        -- Savepoint 1: Insert test material usage
        SAVEPOINT sp_before_usage;
        INSERT INTO Material_Usage (project_id, material_id, quantity_used)
        VALUES (1, 1, 5);
        
        -- Savepoint 2: The trigger auto-updates stock
        SAVEPOINT sp_after_usage;
        
        -- Commit the transaction
        COMMIT;
        SELECT 'Transaction COMMITTED successfully. Stock updated by trigger.' AS result,
               (SELECT current_stock FROM Material WHERE material_id = 1) AS cement_stock_after;
               
    ELSEIF p_action = 'rollback' THEN
        START TRANSACTION;
        
        -- Record the stock before
        SELECT current_stock INTO @stock_before FROM Material WHERE material_id = 1;
        
        -- Make a change
        SAVEPOINT sp_test;
        UPDATE Material SET current_stock = current_stock - 999999 WHERE material_id = 1;
        
        -- Rollback to savepoint
        ROLLBACK TO SAVEPOINT sp_test;
        COMMIT;
        
        SELECT 'Transaction ROLLED BACK to savepoint. No changes made.' AS result,
               @stock_before AS stock_unchanged;
    END IF;
END//

DELIMITER ;