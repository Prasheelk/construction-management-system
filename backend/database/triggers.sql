-- =====================================================
-- Construction Management System - Triggers
-- Demonstrates: BEFORE/AFTER INSERT/UPDATE/DELETE,
--   SIGNAL SQLSTATE, Audit Logging, Validation,
--   Auto-computation, JSON logging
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
    DECLARE gross_pay DECIMAL(12,2);
    DECLARE deduction DECIMAL(12,2);
    DECLARE net_pay DECIMAL(12,2);
    
    SELECT hourly_rate INTO rate 
    FROM Employee 
    WHERE emp_id = NEW.emp_id;
    
    -- Calculate gross pay using regular + overtime (1.5x)
    SET gross_pay = (NEW.hours_worked * rate) + (NEW.overtime_hours * rate * 1.5);
    
    -- Standard deduction 5% (PF, etc.)
    SET deduction = ROUND(gross_pay * 0.05, 2);
    SET net_pay = gross_pay - deduction;
    
    -- Handle half-day (50% pay)
    IF NEW.status = 'Half-Day' THEN
        SET gross_pay = gross_pay * 0.5;
        SET deduction = ROUND(gross_pay * 0.05, 2);
        SET net_pay = gross_pay - deduction;
    END IF;
    
    -- No pay for absent/leave
    IF NEW.status IN ('Absent', 'Leave') THEN
        SET gross_pay = 0;
        SET deduction = 0;
        SET net_pay = 0;
    END IF;
    
    INSERT INTO Payroll (emp_id, pay_date, hours_regular, hours_overtime, gross_amount, deductions, total_amount)
    VALUES (NEW.emp_id, NEW.date, NEW.hours_worked, NEW.overtime_hours, gross_pay, deduction, net_pay)
    ON DUPLICATE KEY UPDATE 
        hours_regular = NEW.hours_worked,
        hours_overtime = NEW.overtime_hours,
        gross_amount = gross_pay,
        deductions = deduction,
        total_amount = net_pay;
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
    DECLARE gross_pay DECIMAL(12,2);
    DECLARE deduction DECIMAL(12,2);
    DECLARE net_pay DECIMAL(12,2);
    
    SELECT hourly_rate INTO rate 
    FROM Employee 
    WHERE emp_id = NEW.emp_id;
    
    SET gross_pay = (NEW.hours_worked * rate) + (NEW.overtime_hours * rate * 1.5);
    SET deduction = ROUND(gross_pay * 0.05, 2);
    SET net_pay = gross_pay - deduction;
    
    IF NEW.status = 'Half-Day' THEN
        SET gross_pay = gross_pay * 0.5;
        SET deduction = ROUND(gross_pay * 0.05, 2);
        SET net_pay = gross_pay - deduction;
    END IF;
    
    IF NEW.status IN ('Absent', 'Leave') THEN
        SET gross_pay = 0; SET deduction = 0; SET net_pay = 0;
    END IF;
    
    UPDATE Payroll 
    SET hours_regular = NEW.hours_worked,
        hours_overtime = NEW.overtime_hours,
        gross_amount = gross_pay,
        deductions = deduction,
        total_amount = net_pay
    WHERE emp_id = NEW.emp_id AND pay_date = NEW.date;
END//

-- =====================================================
-- Trigger 7: Audit Log for Attendance (AFTER INSERT)
-- Demonstrates: JSON-based audit trail logging
-- =====================================================
DROP TRIGGER IF EXISTS trg_audit_attendance_insert//
CREATE TRIGGER trg_audit_attendance_insert
AFTER INSERT ON Attendance
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Log (table_name, operation, record_id, new_values, description)
    VALUES (
        'Attendance', 'INSERT', NEW.attendance_id,
        JSON_OBJECT(
            'emp_id', NEW.emp_id,
            'project_id', NEW.project_id,
            'date', NEW.date,
            'status', NEW.status,
            'hours_worked', NEW.hours_worked,
            'overtime_hours', NEW.overtime_hours
        ),
        CONCAT('Attendance marked for emp_id=', NEW.emp_id, ' on ', NEW.date)
    );
END//

-- =====================================================
-- Trigger 8: Audit Log for Attendance (AFTER UPDATE)
-- Logs old and new values for change tracking
-- =====================================================
DROP TRIGGER IF EXISTS trg_audit_attendance_update//
CREATE TRIGGER trg_audit_attendance_update
AFTER UPDATE ON Attendance
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Log (table_name, operation, record_id, old_values, new_values, description)
    VALUES (
        'Attendance', 'UPDATE', NEW.attendance_id,
        JSON_OBJECT(
            'hours_worked', OLD.hours_worked,
            'overtime_hours', OLD.overtime_hours,
            'status', OLD.status,
            'project_id', OLD.project_id
        ),
        JSON_OBJECT(
            'hours_worked', NEW.hours_worked,
            'overtime_hours', NEW.overtime_hours,
            'status', NEW.status,
            'project_id', NEW.project_id
        ),
        CONCAT('Attendance updated for emp_id=', NEW.emp_id, ' on ', NEW.date)
    );
END//

-- =====================================================
-- Trigger 9: Audit Log for Attendance (AFTER DELETE)
-- Logs deleted record details
-- =====================================================
DROP TRIGGER IF EXISTS trg_audit_attendance_delete//
CREATE TRIGGER trg_audit_attendance_delete
AFTER DELETE ON Attendance
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Log (table_name, operation, record_id, old_values, description)
    VALUES (
        'Attendance', 'DELETE', OLD.attendance_id,
        JSON_OBJECT(
            'emp_id', OLD.emp_id,
            'project_id', OLD.project_id,
            'date', OLD.date,
            'status', OLD.status,
            'hours_worked', OLD.hours_worked,
            'overtime_hours', OLD.overtime_hours
        ),
        CONCAT('Attendance deleted for emp_id=', OLD.emp_id, ' on ', OLD.date)
    );
END//

-- =====================================================
-- Trigger 10: Audit Log for Employee changes
-- Demonstrates: Tracking employee modifications
-- =====================================================
DROP TRIGGER IF EXISTS trg_audit_employee_update//
CREATE TRIGGER trg_audit_employee_update
AFTER UPDATE ON Employee
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Log (table_name, operation, record_id, old_values, new_values, description)
    VALUES (
        'Employee', 'UPDATE', NEW.emp_id,
        JSON_OBJECT('name', OLD.name, 'role', OLD.role, 'hourly_rate', OLD.hourly_rate),
        JSON_OBJECT('name', NEW.name, 'role', NEW.role, 'hourly_rate', NEW.hourly_rate),
        CONCAT('Employee updated: ', OLD.name, ' → ', NEW.name)
    );
END//

-- =====================================================
-- Trigger 11: Audit Log for Material Usage
-- Demonstrates: Stock change tracking
-- =====================================================
DROP TRIGGER IF EXISTS trg_audit_material_usage//
CREATE TRIGGER trg_audit_material_usage
AFTER INSERT ON Material_Usage
FOR EACH ROW
BEGIN
    INSERT INTO Audit_Log (table_name, operation, record_id, new_values, description)
    VALUES (
        'Material_Usage', 'INSERT', NEW.usage_id,
        JSON_OBJECT(
            'project_id', NEW.project_id,
            'material_id', NEW.material_id,
            'quantity_used', NEW.quantity_used
        ),
        CONCAT('Material used: qty=', NEW.quantity_used, ' for project_id=', NEW.project_id)
    );
END//

DELIMITER ;