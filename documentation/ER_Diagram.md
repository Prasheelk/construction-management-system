# ER Diagram — Construction Management System

## Entity-Relationship Description

### Entities and Attributes

#### 1. Client (Strong Entity)
- **client_id** (PK, INT, AUTO_INCREMENT)
- name (VARCHAR(100), NOT NULL)
- email (VARCHAR(100), UNIQUE, NOT NULL)
- phone (VARCHAR(15))
- address (TEXT)
- registration_date (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)

#### 2. Project (Strong Entity)
- **project_id** (PK, INT, AUTO_INCREMENT)
- project_name (VARCHAR(150), NOT NULL)
- *client_id* (FK → Client, NOT NULL)
- start_date (DATE, NOT NULL)
- end_date (DATE)
- budget (DECIMAL(15,2), CHECK >= 0)
- status (ENUM: Planning, In-Progress, Completed, On-Hold)
- created_at (TIMESTAMP)

#### 3. Employee (Strong Entity)
- **emp_id** (PK, INT, AUTO_INCREMENT)
- name (VARCHAR(100), NOT NULL)
- role (ENUM: Engineer, Architect, Supervisor, Worker, Manager)
- hourly_rate (DECIMAL(10,2), CHECK > 0)
- contact (VARCHAR(15), UNIQUE)
- hire_date (TIMESTAMP)

#### 4. Material (Strong Entity)
- **material_id** (PK, INT, AUTO_INCREMENT)
- name (VARCHAR(100), UNIQUE, NOT NULL)
- unit (VARCHAR(20), NOT NULL)
- current_stock (DECIMAL(10,2), DEFAULT 0, CHECK >= 0)
- reorder_level (DECIMAL(10,2), DEFAULT 10)
- unit_price (DECIMAL(10,2), NOT NULL, CHECK > 0)

#### 5. Supplier (Strong Entity)
- **supplier_id** (PK, INT, AUTO_INCREMENT)
- company_name (VARCHAR(100), NOT NULL)
- contact_person (VARCHAR(100))
- phone (VARCHAR(15))
- email (VARCHAR(100))
- address (TEXT)

#### 6. Project_Assignment (Associative/Junction Entity)
- **project_id** (PK/FK → Project)
- **emp_id** (PK/FK → Employee)
- assigned_date (TIMESTAMP)
- role_in_project (VARCHAR(50))

#### 7. Material_Usage (Associative Entity)
- **usage_id** (PK, AUTO_INCREMENT)
- *project_id* (FK → Project, NOT NULL)
- *material_id* (FK → Material, NOT NULL)
- quantity_used (DECIMAL(10,2), CHECK > 0)
- usage_date (TIMESTAMP)

#### 8. Attendance (Strong Entity)
- **attendance_id** (PK, AUTO_INCREMENT)
- *emp_id* (FK → Employee, NOT NULL)
- *project_id* (FK → Project, NOT NULL)
- date (DATE, NOT NULL)
- hours_worked (DECIMAL(4,2), CHECK 0-24)
- overtime_hours (DECIMAL(4,2), DEFAULT 0, CHECK 0-12)
- UNIQUE(emp_id, date)

#### 9. Payroll (Strong Entity)
- **payroll_id** (PK, AUTO_INCREMENT)
- *emp_id* (FK → Employee, NOT NULL)
- pay_date (DATE, NOT NULL)
- hours_regular (DECIMAL(6,2))
- hours_overtime (DECIMAL(6,2))
- total_amount (DECIMAL(12,2), CHECK >= 0)
- payment_status (ENUM: Pending, Paid)
- UNIQUE(emp_id, pay_date)

#### 10. Material_Supply (Associative Entity)
- **supplier_id** (PK/FK → Supplier)
- **material_id** (PK/FK → Material)
- price_per_unit (DECIMAL(10,2), CHECK > 0)
- lead_time_days (INT, CHECK > 0)

---

## Relationships

### 1. Client — Project (1:N)
- **Cardinality:** One client can have Many projects
- **Participation:** Client: partial | Project: total (every project has a client)
- **Referential Action:** ON DELETE RESTRICT, ON UPDATE CASCADE
- **Meaning:** A client commissions multiple projects; cannot delete client with active projects

### 2. Project — Employee via Project_Assignment (M:N)
- **Cardinality:** Many-to-Many (resolved via junction table)
- **Participation:** Both partial (not all employees are assigned, not all projects have all employees)
- **Referential Action:** ON DELETE CASCADE both sides
- **Meaning:** Employees can work on multiple projects; projects can have multiple employees

### 3. Project — Material via Material_Usage (M:N)
- **Cardinality:** Many-to-Many (resolved via junction table)
- **Participation:** Both partial
- **Referential Action:** Project: CASCADE, Material: RESTRICT
- **Meaning:** Multiple materials used across projects; can't delete material with usage records

### 4. Employee — Attendance (1:N)
- **Cardinality:** One employee has Many attendance records
- **Participation:** Employee: partial | Attendance: total
- **Referential Action:** ON DELETE CASCADE
- **Meaning:** Each attendance belongs to one employee

### 5. Employee — Payroll (1:N)
- **Cardinality:** One employee has Many payroll records
- **Participation:** Employee: partial | Payroll: total
- **Referential Action:** ON DELETE CASCADE
- **Meaning:** Each payroll entry belongs to one employee

### 6. Supplier — Material via Material_Supply (M:N)
- **Cardinality:** Many-to-Many (resolved via junction table)
- **Participation:** Both partial
- **Referential Action:** ON DELETE CASCADE both sides
- **Meaning:** Suppliers can provide multiple materials; materials can have multiple suppliers

### 7. Project — Attendance (1:N)
- **Cardinality:** One project has Many attendance records
- **Participation:** Project: partial | Attendance: total
- **Referential Action:** ON DELETE CASCADE
- **Meaning:** Attendance is always for a specific project site

---

## ER Diagram (Text Representation)

```
┌─────────────┐       1:N        ┌──────────────┐
│   CLIENT    │─────────────────▶│   PROJECT    │
│             │  ON DELETE       │              │
│ client_id(PK)   RESTRICT      │ project_id(PK)
│ name        │                  │ project_name │
│ email (UQ)  │                  │ client_id(FK)│
│ phone       │                  │ budget       │
│ address     │                  │ status       │
└─────────────┘                  └──────┬───────┘
                                        │
                              ┌─────────┼──────────┐
                              │         │          │
                         M:N  ▼    1:N  ▼     M:N  ▼
                    ┌──────────┐  ┌──────────┐  ┌──────────────┐
                    │ PROJECT_ │  │ATTENDANCE│  │MATERIAL_USAGE│
                    │ASSIGNMENT│  │          │  │              │
                    │proj_id   │  │att_id(PK)│  │usage_id(PK)  │
                    │emp_id    │  │emp_id(FK)│  │project_id(FK)│
                    │role      │  │proj_id(FK│  │material_id(FK│
                    └────┬─────┘  │date      │  │quantity_used │
                         │        │hours     │  └──────┬───────┘
                         │        └────┬─────┘         │
                         │             │               │
                         ▼             ▼               ▼
                    ┌──────────┐  ┌──────────┐  ┌──────────────┐
                    │ EMPLOYEE │  │ PAYROLL  │  │  MATERIAL    │
                    │          │  │          │  │              │
                    │emp_id(PK)│  │pyrl_id(PK│  │matrl_id(PK)  │
                    │name      │◀─│emp_id(FK)│  │name (UQ)     │
                    │role      │  │pay_date  │  │current_stock │
                    │hourly_rate  │total_amt │  │unit_price    │
                    │contact(UQ│  │status    │  └──────┬───────┘
                    └──────────┘  └──────────┘         │
                                                  M:N  │
                                               ┌───────┘
                                               ▼
                                        ┌──────────────┐
                                        │MATERIAL_SUPPLY│
                                        │              │
                                        │supplier_id(FK│
                                        │material_id(FK│
                                        │price_per_unit│
                                        │lead_time_days│
                                        └──────┬───────┘
                                               │
                                               ▼
                                        ┌──────────────┐
                                        │  SUPPLIER    │
                                        │              │
                                        │supplier_id(PK│
                                        │company_name  │
                                        │contact_person│
                                        │phone, email  │
                                        └──────────────┘
```

---

## Cardinality Summary

| Relationship | Type | FK Location | Delete Rule |
|-------------|------|-------------|-------------|
| Client → Project | 1:N | Project.client_id | RESTRICT |
| Project ↔ Employee | M:N | Project_Assignment | CASCADE |
| Project ↔ Material | M:N | Material_Usage | CASCADE/RESTRICT |
| Employee → Attendance | 1:N | Attendance.emp_id | CASCADE |
| Employee → Payroll | 1:N | Payroll.emp_id | CASCADE |
| Project → Attendance | 1:N | Attendance.project_id | CASCADE |
| Supplier ↔ Material | M:N | Material_Supply | CASCADE |

---

## Triggers Summary

| # | Trigger Name | Event | Purpose |
|---|-------------|-------|---------|
| 1 | trg_prevent_negative_stock | BEFORE INSERT on Material_Usage | Prevents stock going negative |
| 2 | trg_update_stock_after_usage | AFTER INSERT on Material_Usage | Auto-reduces material stock |
| 3 | trg_calc_payroll | AFTER INSERT on Attendance | Auto-calculates pay |
| 4 | trg_validate_project_dates | BEFORE INSERT on Project | Validates end ≥ start date |
| 5 | trg_validate_project_dates_update | BEFORE UPDATE on Project | Same validation on update |
| 6 | trg_recalc_payroll_on_update | AFTER UPDATE on Attendance | Recalculates on attendance change |

## Stored Procedures Summary

| # | Procedure | Parameters | Purpose |
|---|----------|-----------|---------|
| 1 | sp_get_project_details | IN: project_id, OUT: employees, material_cost, labor_cost | Project budget breakdown |
| 2 | sp_assign_employee | IN: project_id, emp_id, role, OUT: status | Assignment with validation |
| 3 | sp_low_stock_report | None | Materials below reorder level |
| 4 | sp_monthly_payroll | IN: month, year, OUT: total_payroll | Monthly pay summary |
| 5 | sp_transaction_demo | IN: action (commit/rollback) | ACID property demo |

## Views Summary

| # | View Name | Purpose |
|---|----------|---------|
| 1 | v_project_summary | Project details with client, costs, budget utilization |
| 2 | v_material_stock_status | Material stock with alerts, supplier info |
| 3 | v_employee_payroll | Employee pay summary with attendance stats |
| 4 | v_project_employee_details | All project-employee assignments |

## Index Optimization

| Index Name | Table | Column(s) | Purpose |
|-----------|-------|-----------|---------|
| idx_project_status | Project | status | Filter by project status |
| idx_project_client | Project | client_id | JOIN optimization |
| idx_project_dates | Project | start_date, end_date | Date range queries |
| idx_material_stock | Material | current_stock | Low stock queries |
| idx_material_reorder | Material | current_stock, reorder_level | Stock alert queries |
| idx_attendance_date | Attendance | date | Date-based lookups |
| idx_attendance_emp | Attendance | emp_id, date | Unique attendance check |
| idx_payroll_status | Payroll | payment_status | Filter by status |
| idx_payroll_date | Payroll | pay_date | Date range queries |
| idx_material_usage_date | Material_Usage | usage_date | Usage history queries |
| idx_employee_role | Employee | role | Role-based filtering |
