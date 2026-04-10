-- =====================================================
-- Construction Management System - Sample Data
-- Comprehensive test data for all tables
-- =====================================================

USE construction_db;

-- =====================================================
-- Clients (5 records)
-- =====================================================
INSERT INTO Client (name, email, phone, address) VALUES
('NHAI', 'contact@nhai.gov.in', '01123456789', 'G-5, Sector 10, Dwarka, New Delhi'),
('DMRC', 'info@dmrc.org', '01198765432', 'Metro Bhawan, Fire Brigade Lane, New Delhi'),
('DLF Ltd', 'projects@dlf.in', '01244567890', 'DLF Gateway Tower, DLF City Phase 3, Gurugram, Haryana'),
('PWD Maharashtra', 'pwd@maharashtra.gov.in', '02223459876', 'Mantralaya, Mumbai, Maharashtra'),
('L&T Construction', 'lnt@larsentoubro.com', '02212345678', 'L&T House, Ballard Estate, Mumbai, Maharashtra');

-- =====================================================
-- Projects (5 records with various statuses)
-- =====================================================
INSERT INTO Project (project_name, client_id, start_date, end_date, budget, status) VALUES
('Highway Extension NH-48', 1, '2024-01-15', '2025-01-15', 50000000.00, 'In-Progress'),
('Metro Station Phase 2', 2, '2024-03-01', '2025-06-01', 75000000.00, 'Planning'),
('Commercial Complex Cybercity', 3, '2023-11-01', '2024-12-01', 120000000.00, 'In-Progress'),
('Bridge Rehabilitation Pune', 4, '2024-02-10', '2024-08-10', 25000000.00, 'Completed'),
('Residential Township Thane', 5, '2024-05-01', '2026-05-01', 200000000.00, 'Planning');

-- =====================================================
-- Employees (10 records across different roles)
-- =====================================================
INSERT INTO Employee (name, role, hourly_rate, contact) VALUES
('Rajesh Kumar', 'Engineer', 500.00, '9876543210'),
('Priya Singh', 'Supervisor', 350.00, '9876543211'),
('Amit Sharma', 'Manager', 800.00, '9876543212'),
('Suresh Patel', 'Worker', 200.00, '9876543213'),
('Deepa Verma', 'Architect', 600.00, '9876543214'),
('Vikram Singh', 'Engineer', 550.00, '9876543215'),
('Anita Desai', 'Supervisor', 400.00, '9876543216'),
('Ramesh Yadav', 'Worker', 200.00, '9876543217'),
('Sunil Gupta', 'Worker', 220.00, '9876543218'),
('Meera Joshi', 'Engineer', 480.00, '9876543219');

-- =====================================================
-- Materials (8 records with varied stock levels)
-- =====================================================
INSERT INTO Material (name, unit, current_stock, reorder_level, unit_price) VALUES
('Cement', 'Bags', 1250.00, 200.00, 380.00),
('Steel TMT Bars', 'Tons', 45.00, 10.00, 65000.00),
('River Sand', 'Cubic Meter', 320.00, 50.00, 1200.00),
('Red Bricks', 'Pieces', 8500.00, 2000.00, 8.00),
('Exterior Paint', 'Liters', 15.00, 20.00, 280.00),
('Gravel', 'Cubic Meter', 180.00, 30.00, 950.00),
('Teak Wood', 'Cubic Feet', 500.00, 100.00, 450.00),
('Tempered Glass', 'Square Meter', 75.00, 25.00, 850.00);

-- =====================================================
-- Project Assignments (12 records)
-- =====================================================
INSERT INTO Project_Assignment (project_id, emp_id, role_in_project) VALUES
(1, 1, 'Site Engineer'),
(1, 2, 'Site Supervisor'),
(1, 4, 'Mason'),
(1, 8, 'General Labor'),
(2, 5, 'Design Architect'),
(2, 6, 'Structural Engineer'),
(3, 3, 'Project Manager'),
(3, 7, 'Safety Supervisor'),
(3, 8, 'General Labor'),
(3, 9, 'Helper'),
(4, 1, 'Inspection Engineer'),
(4, 9, 'Worker'),
(5, 5, 'Chief Architect'),
(5, 10, 'Planning Engineer');

-- =====================================================
-- Material Usage (15 records)
-- Note: Triggers auto-update stock levels
-- =====================================================
INSERT INTO Material_Usage (project_id, material_id, quantity_used, usage_date) VALUES
(1, 1, 150.00, '2024-02-01'),
(1, 2, 5.00, '2024-02-05'),
(1, 3, 80.00, '2024-02-10'),
(1, 1, 100.00, '2024-02-15'),
(1, 6, 40.00, '2024-02-20'),
(3, 1, 200.00, '2024-01-10'),
(3, 4, 2500.00, '2024-01-15'),
(3, 2, 8.00, '2024-01-20'),
(3, 5, 5.00, '2024-02-01'),
(3, 8, 20.00, '2024-02-10'),
(4, 1, 100.00, '2024-03-01'),
(4, 2, 3.00, '2024-03-05'),
(4, 3, 50.00, '2024-03-10'),
(1, 7, 30.00, '2024-03-01'),
(3, 6, 25.00, '2024-03-05');

-- =====================================================
-- Attendance (20+ records)
-- Note: Triggers auto-calculate payroll
-- =====================================================
INSERT INTO Attendance (emp_id, project_id, date, hours_worked, overtime_hours) VALUES
(1, 1, '2024-03-11', 8.00, 2.00),
(2, 1, '2024-03-11', 8.00, 1.00),
(4, 1, '2024-03-11', 9.00, 0.00),
(3, 3, '2024-03-11', 8.00, 3.00),
(7, 3, '2024-03-11', 8.00, 0.00),
(8, 3, '2024-03-11', 10.00, 2.00),
(1, 1, '2024-03-12', 8.00, 0.00),
(2, 1, '2024-03-12', 8.00, 0.00),
(4, 1, '2024-03-12', 8.00, 1.00),
(3, 3, '2024-03-12', 8.00, 2.00),
(5, 2, '2024-03-12', 6.00, 0.00),
(6, 2, '2024-03-12', 8.00, 1.00),
(1, 1, '2024-03-13', 8.00, 1.00),
(2, 1, '2024-03-13', 8.00, 2.00),
(4, 1, '2024-03-13', 9.00, 0.00),
(3, 3, '2024-03-13', 8.00, 0.00),
(7, 3, '2024-03-13', 8.00, 1.00),
(9, 4, '2024-03-13', 8.00, 0.00),
(10, 5, '2024-03-13', 7.00, 0.00),
(8, 3, '2024-03-13', 8.00, 0.00),
(1, 1, '2024-03-14', 8.00, 2.00),
(2, 1, '2024-03-14', 8.00, 0.00),
(3, 3, '2024-03-14', 8.00, 1.00),
(5, 2, '2024-03-14', 8.00, 0.00),
(6, 2, '2024-03-14', 8.00, 2.00);

-- =====================================================
-- Suppliers (4 records)
-- =====================================================
INSERT INTO Supplier (company_name, contact_person, phone, email, address) VALUES
('BuildMart Supplies', 'Ramesh Agarwal', '9812345678', 'sales@buildmart.com', 'Karol Bagh, New Delhi'),
('Steel Authority India', 'Vikram Mehta', '9823456789', 'vikram@steelauthority.com', 'Andheri East, Mumbai'),
('UltraTech Cement Corp', 'Suresh Kumar', '9834567890', 'suresh@ultratechcement.com', 'T. Nagar, Chennai'),
('Timber World India', 'Anil Sharma', '9845678901', 'anil@timberworld.com', 'Whitefield, Bangalore');

-- =====================================================
-- Material Supply (supplier-material pricing)
-- =====================================================
INSERT INTO Material_Supply (supplier_id, material_id, price_per_unit, lead_time_days) VALUES
(1, 3, 1100.00, 3),
(1, 4, 7.50, 2),
(1, 6, 900.00, 4),
(1, 8, 820.00, 5),
(2, 2, 64000.00, 7),
(2, 7, 430.00, 6),
(3, 1, 370.00, 2),
(3, 5, 265.00, 3),
(4, 7, 440.00, 5),
(4, 3, 1150.00, 4);