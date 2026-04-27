-- =====================================================
-- Construction Management System - User-Defined Functions
-- Demonstrates: CREATE FUNCTION, DETERMINISTIC,
--   READS SQL DATA, scalar return values
-- =====================================================

USE construction_db;

DELIMITER //

-- =====================================================
-- Function 1: Calculate Gross Pay
-- Demonstrates: UDF with multiple parameters, arithmetic
-- Usage: SELECT fn_calc_gross_pay(500.00, 8.00, 2.00);
-- =====================================================
DROP FUNCTION IF EXISTS fn_calc_gross_pay//
CREATE FUNCTION fn_calc_gross_pay(
    p_hourly_rate DECIMAL(10,2),
    p_hours_worked DECIMAL(4,2),
    p_overtime_hours DECIMAL(4,2)
) RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
    DECLARE gross DECIMAL(12,2);
    SET gross = (p_hours_worked * p_hourly_rate) + (p_overtime_hours * p_hourly_rate * 1.5);
    RETURN gross;
END//

-- =====================================================
-- Function 2: Calculate Attendance Percentage
-- Demonstrates: UDF with READS SQL DATA, date logic
-- Usage: SELECT fn_attendance_percentage(1, 3, 2024);
-- =====================================================
DROP FUNCTION IF EXISTS fn_attendance_percentage//
CREATE FUNCTION fn_attendance_percentage(
    p_emp_id INT,
    p_month INT,
    p_year INT
) RETURNS DECIMAL(5,2)
READS SQL DATA
BEGIN
    DECLARE total_working_days INT;
    DECLARE days_present INT;
    DECLARE pct DECIMAL(5,2);
    
    -- Working days = weekdays in the month (approximate 22)
    SET total_working_days = 22;
    
    SELECT COUNT(*) INTO days_present
    FROM Attendance
    WHERE emp_id = p_emp_id 
      AND MONTH(date) = p_month 
      AND YEAR(date) = p_year
      AND status IN ('Present', 'Half-Day');
    
    IF total_working_days = 0 THEN
        SET pct = 0;
    ELSE
        SET pct = ROUND((days_present * 100.0) / total_working_days, 2);
    END IF;
    
    RETURN pct;
END//

-- =====================================================
-- Function 3: Project Health Score (0-100)
-- Demonstrates: Complex UDF, multiple queries, CASE
-- Usage: SELECT fn_project_health_score(1);
-- =====================================================
DROP FUNCTION IF EXISTS fn_project_health_score//
CREATE FUNCTION fn_project_health_score(
    p_project_id INT
) RETURNS INT
READS SQL DATA
BEGIN
    DECLARE budget_score INT DEFAULT 25;
    DECLARE schedule_score INT DEFAULT 25;
    DECLARE team_score INT DEFAULT 25;
    DECLARE material_score INT DEFAULT 25;
    DECLARE total_budget DECIMAL(15,2);
    DECLARE spent DECIMAL(15,2);
    DECLARE days_total INT;
    DECLARE days_elapsed INT;
    DECLARE team_count INT;
    DECLARE p_status VARCHAR(20);
    
    -- Budget utilization check
    SELECT budget, status INTO total_budget, p_status
    FROM Project WHERE project_id = p_project_id;
    
    SELECT COALESCE(SUM(mu.quantity_used * m.unit_price), 0) INTO spent
    FROM Material_Usage mu
    JOIN Material m ON mu.material_id = m.material_id
    WHERE mu.project_id = p_project_id;
    
    IF total_budget > 0 AND (spent / total_budget) <= 0.8 THEN
        SET budget_score = 25;
    ELSEIF total_budget > 0 AND (spent / total_budget) <= 1.0 THEN
        SET budget_score = 15;
    ELSE
        SET budget_score = 5;
    END IF;
    
    -- Schedule check
    IF p_status = 'Completed' THEN
        SET schedule_score = 25;
    ELSEIF p_status = 'On-Hold' THEN
        SET schedule_score = 10;
    ELSE
        SET schedule_score = 20;
    END IF;
    
    -- Team size check
    SELECT COUNT(*) INTO team_count
    FROM Project_Assignment WHERE project_id = p_project_id;
    
    IF team_count >= 3 THEN SET team_score = 25;
    ELSEIF team_count >= 1 THEN SET team_score = 15;
    ELSE SET team_score = 5;
    END IF;
    
    RETURN budget_score + schedule_score + team_score + material_score;
END//

-- =====================================================
-- Function 4: Format Indian Currency
-- Demonstrates: String manipulation in UDF
-- Usage: SELECT fn_format_inr(1500000.50);
-- =====================================================
DROP FUNCTION IF EXISTS fn_format_inr//
CREATE FUNCTION fn_format_inr(
    p_amount DECIMAL(15,2)
) RETURNS VARCHAR(50)
DETERMINISTIC
BEGIN
    IF p_amount >= 10000000 THEN
        RETURN CONCAT('₹', ROUND(p_amount / 10000000, 2), ' Cr');
    ELSEIF p_amount >= 100000 THEN
        RETURN CONCAT('₹', ROUND(p_amount / 100000, 2), ' L');
    ELSE
        RETURN CONCAT('₹', FORMAT(p_amount, 2));
    END IF;
END//

-- =====================================================
-- Function 5: Get Employee Full Info String
-- Demonstrates: CONCAT, UPPER, COALESCE in UDF
-- Usage: SELECT fn_employee_label(1);
-- =====================================================
DROP FUNCTION IF EXISTS fn_employee_label//
CREATE FUNCTION fn_employee_label(
    p_emp_id INT
) RETURNS VARCHAR(200)
READS SQL DATA
BEGIN
    DECLARE lbl VARCHAR(200);
    
    SELECT CONCAT(
        UPPER(SUBSTRING(name, 1, 1)), LOWER(SUBSTRING(name, 2)),
        ' [', role, '] - ₹', hourly_rate, '/hr'
    ) INTO lbl
    FROM Employee WHERE emp_id = p_emp_id;
    
    RETURN COALESCE(lbl, 'Unknown Employee');
END//

DELIMITER ;
