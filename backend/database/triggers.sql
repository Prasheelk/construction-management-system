-- =====================================================
-- Construction Management System - Triggers
-- Demonstrates: BEFORE/AFTER INSERT/UPDATE/DELETE
-- =====================================================

USE construction_db;

DELIMITER //

-- =====================================================
-- Trigger 1: Prevent negative stock (BEFORE INSERT)
-- Fires BEFORE inserting material usage to validate
-- Uses: SIGNAL SQLSTATE for error handling
-- =====================================================
DROP TRIGGER IF EXISTS trg_prevent_negative_stock//
CREATE TRIGGER trg_prevent_negative_stock
BEFORE INSERT ON Material_Usage
FOR EACH ROW
BEGIN
    DECLARE available DECIMAL(10,2);
    SELECT current_stock INTO available 
    FROM Material 
    WHERE material_id = NEW.material_id;
    
    IF available < NEW.quantity_used THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Error: Insufficient material stock. Cannot use more than available.';
    END IF;
END//

-- =====================================================
-- Trigger 2: Auto-update material stock (AFTER INSERT)
-- Fires AFTER material usage to reduce stock
-- Demonstrates: automatic data consistency
-- =====================================================
DROP TRIGGER IF EXISTS trg_update_stock_after_usage//
CREATE TRIGGER trg_update_stock_after_usage
AFTER INSERT ON Material_Usage
FOR EACH ROW
BEGIN
    UPDATE Material 
    SET current_stock = current_stock - NEW.quantity_used
    WHERE material_id = NEW.material_id;
END//

-- =====================================================
-- Trigger 3: Auto-calculate payroll (AFTER INSERT)
-- Fires AFTER attendance record to calculate pay
-- Regular hours * rate + Overtime * rate * 1.5
-- =====================================================
DROP TRIGGER IF EXISTS trg_calc_payroll//
CREATE TRIGGER trg_calc_payroll
AFTER INSERT ON Attendance
FOR EACH ROW
BEGIN
    DECLARE rate DECIMAL(10,2);
    DECLARE total_pay DECIMAL(12,2);
    
    SELECT hourly_rate INTO rate 
    FROM Employee 
    WHERE emp_id = NEW.emp_id;
    
    SET total_pay = (NEW.hours_worked * rate) + (NEW.overtime_hours * rate * 1.5);
    
    INSERT INTO Payroll (emp_id, pay_date, hours_regular, hours_overtime, total_amount)
    VALUES (NEW.emp_id, NEW.date, NEW.hours_worked, NEW.overtime_hours, total_pay)
    ON DUPLICATE KEY UPDATE 
        hours_regular = NEW.hours_worked,
        hours_overtime = NEW.overtime_hours,
        total_amount = total_pay;
END//

-- =====================================================
-- Trigger 4: Validate project dates (BEFORE INSERT)
-- Prevents end_date < start_date on Project insert
-- Demonstrates: data validation trigger
-- =====================================================
DROP TRIGGER IF EXISTS trg_validate_project_dates//
CREATE TRIGGER trg_validate_project_dates
BEFORE INSERT ON Project
FOR EACH ROW
BEGIN
    IF NEW.end_date IS NOT NULL AND NEW.end_date < NEW.start_date THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Project end date cannot be before start date.';
    END IF;
END//

-- =====================================================
-- Trigger 5: Validate project dates on UPDATE
-- Prevents invalid date changes on existing projects
-- =====================================================
DROP TRIGGER IF EXISTS trg_validate_project_dates_update//
CREATE TRIGGER trg_validate_project_dates_update
BEFORE UPDATE ON Project
FOR EACH ROW
BEGIN
    IF NEW.end_date IS NOT NULL AND NEW.end_date < NEW.start_date THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Project end date cannot be before start date.';
    END IF;
END//

-- =====================================================
-- Trigger 6: Auto-update payroll on attendance UPDATE
-- Recalculates payroll when attendance is modified
-- =====================================================
DROP TRIGGER IF EXISTS trg_recalc_payroll_on_update//
CREATE TRIGGER trg_recalc_payroll_on_update
AFTER UPDATE ON Attendance
FOR EACH ROW
BEGIN
    DECLARE rate DECIMAL(10,2);
    DECLARE total_pay DECIMAL(12,2);
    
    SELECT hourly_rate INTO rate 
    FROM Employee 
    WHERE emp_id = NEW.emp_id;
    
    SET total_pay = (NEW.hours_worked * rate) + (NEW.overtime_hours * rate * 1.5);
    
    UPDATE Payroll 
    SET hours_regular = NEW.hours_worked,
        hours_overtime = NEW.overtime_hours,
        total_amount = total_pay
    WHERE emp_id = NEW.emp_id AND pay_date = NEW.date;
END//

DELIMITER ;