-- =====================================================
-- Construction Management System - Database Schema
-- DBMS CP Project | MySQL 8.0+
-- Demonstrates: DDL, Constraints, Normalization (3NF),
--   ALTER TABLE, Audit Logging
-- =====================================================

DROP DATABASE IF EXISTS construction_db;
CREATE DATABASE construction_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE construction_db;

-- =====================================================
-- 1. Client Table
-- Demonstrates: PRIMARY KEY, NOT NULL, UNIQUE, DEFAULT
-- =====================================================
CREATE TABLE Client (
    client_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    address TEXT,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. Project Table
-- Demonstrates: FOREIGN KEY, CHECK, ENUM, RESTRICT
-- =====================================================
CREATE TABLE Project (
    project_id INT PRIMARY KEY AUTO_INCREMENT,
    project_name VARCHAR(150) NOT NULL,
    client_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    budget DECIMAL(15,2) CHECK (budget >= 0),
    status ENUM('Planning', 'In-Progress', 'Completed', 'On-Hold') DEFAULT 'Planning',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES Client(client_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK (end_date IS NULL OR end_date >= start_date)
);

-- =====================================================
-- 3. Employee Table
-- Demonstrates: UNIQUE, CHECK, DEFAULT, NOT NULL
-- =====================================================
CREATE TABLE Employee (
    emp_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    role ENUM('Engineer', 'Architect', 'Supervisor', 'Worker', 'Manager') NOT NULL,
    hourly_rate DECIMAL(10,2) CHECK (hourly_rate > 0),
    contact VARCHAR(15) UNIQUE,
    hire_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4. Material Table
-- Demonstrates: CHECK, DEFAULT, UNIQUE
-- =====================================================
CREATE TABLE Material (
    material_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) UNIQUE NOT NULL,
    unit VARCHAR(20) NOT NULL,
    current_stock DECIMAL(10,2) DEFAULT 0 CHECK (current_stock >= 0),
    reorder_level DECIMAL(10,2) DEFAULT 10,
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price > 0)
);

-- =====================================================
-- 5. Project_Assignment (Junction Table - M:N)
-- Demonstrates: Composite PRIMARY KEY, CASCADE
-- =====================================================
CREATE TABLE Project_Assignment (
    project_id INT,
    emp_id INT,
    assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role_in_project VARCHAR(50),
    PRIMARY KEY (project_id, emp_id),
    FOREIGN KEY (project_id) REFERENCES Project(project_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (emp_id) REFERENCES Employee(emp_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- =====================================================
-- 6. Material_Usage (Junction Table - M:N)
-- Demonstrates: NOT NULL, CASCADE/RESTRICT mix
-- =====================================================
CREATE TABLE Material_Usage (
    usage_id INT PRIMARY KEY AUTO_INCREMENT,
    project_id INT NOT NULL,
    material_id INT NOT NULL,
    quantity_used DECIMAL(10,2) NOT NULL CHECK (quantity_used > 0),
    usage_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES Project(project_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (material_id) REFERENCES Material(material_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- =====================================================
-- 7. Attendance Table
-- Demonstrates: UNIQUE compound key, CHECK, CASCADE,
--   ENUM for status
-- =====================================================
CREATE TABLE Attendance (
    attendance_id INT PRIMARY KEY AUTO_INCREMENT,
    emp_id INT NOT NULL,
    project_id INT NOT NULL,
    date DATE NOT NULL,
    status ENUM('Present', 'Absent', 'Half-Day', 'Leave') DEFAULT 'Present',
    hours_worked DECIMAL(4,2) CHECK (hours_worked >= 0 AND hours_worked <= 24),
    overtime_hours DECIMAL(4,2) DEFAULT 0 CHECK (overtime_hours >= 0 AND overtime_hours <= 12),
    check_in_time TIME DEFAULT NULL,
    check_out_time TIME DEFAULT NULL,
    remarks VARCHAR(255) DEFAULT NULL,
    FOREIGN KEY (emp_id) REFERENCES Employee(emp_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (project_id) REFERENCES Project(project_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY unique_attendance (emp_id, date)
);

-- =====================================================
-- 8. Payroll Table
-- Demonstrates: DEFAULT, CHECK, UNIQUE compound key
-- =====================================================
CREATE TABLE Payroll (
    payroll_id INT PRIMARY KEY AUTO_INCREMENT,
    emp_id INT NOT NULL,
    pay_date DATE NOT NULL,
    hours_regular DECIMAL(6,2) DEFAULT 0,
    hours_overtime DECIMAL(6,2) DEFAULT 0,
    gross_amount DECIMAL(12,2) DEFAULT 0 CHECK (gross_amount >= 0),
    deductions DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) DEFAULT 0 CHECK (total_amount >= 0),
    payment_status ENUM('Pending', 'Paid') DEFAULT 'Pending',
    FOREIGN KEY (emp_id) REFERENCES Employee(emp_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY unique_payroll (emp_id, pay_date)
);

-- =====================================================
-- 9. Supplier Table
-- =====================================================
CREATE TABLE Supplier (
    supplier_id INT PRIMARY KEY AUTO_INCREMENT,
    company_name VARCHAR(100) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(15),
    email VARCHAR(100),
    address TEXT
);

-- =====================================================
-- 10. Material_Supply (Junction Table - M:N)
-- Demonstrates: Composite PK, CASCADE
-- =====================================================
CREATE TABLE Material_Supply (
    supplier_id INT,
    material_id INT,
    price_per_unit DECIMAL(10,2) CHECK (price_per_unit > 0),
    lead_time_days INT CHECK (lead_time_days > 0),
    PRIMARY KEY (supplier_id, material_id),
    FOREIGN KEY (supplier_id) REFERENCES Supplier(supplier_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (material_id) REFERENCES Material(material_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- =====================================================
-- 11. Audit_Log Table (NEW)
-- Demonstrates: Audit Trail, triggered logging
-- Tracks all INSERT/UPDATE/DELETE across tables
-- =====================================================
CREATE TABLE Audit_Log (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(50) NOT NULL,
    operation ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    record_id INT NOT NULL,
    old_values JSON DEFAULT NULL,
    new_values JSON DEFAULT NULL,
    changed_by VARCHAR(100) DEFAULT 'SYSTEM',
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    description VARCHAR(500) DEFAULT NULL
);

-- =====================================================
-- 12. Attendance_Summary Table (NEW - Derived/Rollup)
-- Demonstrates: Summary/Rollup table, monthly aggregation
-- =====================================================
CREATE TABLE Attendance_Summary (
    summary_id INT PRIMARY KEY AUTO_INCREMENT,
    emp_id INT NOT NULL,
    summary_month INT NOT NULL,
    summary_year INT NOT NULL,
    total_present INT DEFAULT 0,
    total_absent INT DEFAULT 0,
    total_half_days INT DEFAULT 0,
    total_leaves INT DEFAULT 0,
    total_hours DECIMAL(8,2) DEFAULT 0,
    total_overtime DECIMAL(8,2) DEFAULT 0,
    attendance_percentage DECIMAL(5,2) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (emp_id) REFERENCES Employee(emp_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY unique_monthly_summary (emp_id, summary_month, summary_year)
);

-- =====================================================
-- ALTER TABLE Demonstrations (DDL)
-- Shows: ADD COLUMN, MODIFY COLUMN, ADD INDEX
-- =====================================================
ALTER TABLE Employee ADD COLUMN email VARCHAR(100) DEFAULT NULL AFTER contact;
ALTER TABLE Employee ADD COLUMN department VARCHAR(50) DEFAULT 'General' AFTER role;
ALTER TABLE Project ADD COLUMN priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium' AFTER status;
ALTER TABLE Project ADD COLUMN completion_percentage DECIMAL(5,2) DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100);

-- =====================================================
-- INDEXES - Performance Optimization
-- =====================================================
CREATE INDEX idx_project_status ON Project(status);
CREATE INDEX idx_project_client ON Project(client_id);
CREATE INDEX idx_project_dates ON Project(start_date, end_date);
CREATE INDEX idx_project_priority ON Project(priority);
CREATE INDEX idx_material_stock ON Material(current_stock);
CREATE INDEX idx_material_reorder ON Material(current_stock, reorder_level);
CREATE INDEX idx_attendance_date ON Attendance(date);
CREATE INDEX idx_attendance_emp ON Attendance(emp_id, date);
CREATE INDEX idx_attendance_status ON Attendance(status);
CREATE INDEX idx_attendance_project ON Attendance(project_id, date);
CREATE INDEX idx_payroll_status ON Payroll(payment_status);
CREATE INDEX idx_payroll_date ON Payroll(pay_date);
CREATE INDEX idx_material_usage_date ON Material_Usage(usage_date);
CREATE INDEX idx_employee_role ON Employee(role);
CREATE INDEX idx_employee_dept ON Employee(department);
CREATE INDEX idx_audit_table ON Audit_Log(table_name, operation);
CREATE INDEX idx_audit_date ON Audit_Log(changed_at);
CREATE INDEX idx_summary_month ON Attendance_Summary(summary_month, summary_year);