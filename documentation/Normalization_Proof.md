# Normalization Proof — Construction Management System

## Overview
This document proves that the database schema is normalized to **BCNF (Boyce-Codd Normal Form)**.

---

## 1NF (First Normal Form)
> **Requirement:** All attributes contain atomic values; no repeating groups.

### ✅ Verified for all tables:

| Table | Proof |
|-------|-------|
| **Client** | All columns (name, email, phone, address) hold single atomic values. No multi-valued or repeating attributes. |
| **Project** | Each column stores a single value. Status uses ENUM (atomic). No arrays or nested structures. |
| **Employee** | name, role, hourly_rate, contact — all atomic. role uses ENUM with single values. |
| **Material** | name, unit, current_stock, unit_price — all scalar atomic values. |
| **Project_Assignment** | Junction table with atomic columns. No repeating groups — each employee-project pair is a separate row. |
| **Material_Usage** | Each usage is a separate row with atomic values (usage_id, quantity_used, etc.). |
| **Attendance** | Each attendance record is atomic. One row per employee per date (enforced by UNIQUE constraint). |
| **Payroll** | Scalar values only. One row per employee per pay date. |
| **Supplier** | All attributes are atomic strings/numbers. |
| **Material_Supply** | Junction table with atomic attributes. |

**Conclusion:** All tables satisfy 1NF. ✅

---

## 2NF (Second Normal Form)
> **Requirement:** In 1NF + every non-key attribute is fully functionally dependent on the entire primary key (no partial dependencies).

### Tables with single-column primary keys (trivially 2NF):
- **Client** (PK: client_id) — all attributes depend on client_id alone
- **Project** (PK: project_id) — all attributes depend on project_id  
- **Employee** (PK: emp_id) — all attributes depend on emp_id
- **Material** (PK: material_id) — all attributes depend on material_id
- **Material_Usage** (PK: usage_id) — all attributes depend on usage_id
- **Attendance** (PK: attendance_id) — all attributes depend on attendance_id
- **Payroll** (PK: payroll_id) — all attributes depend on payroll_id
- **Supplier** (PK: supplier_id) — all attributes depend on supplier_id

### Tables with composite primary keys:

#### Project_Assignment (PK: project_id, emp_id)
| Attribute | Dependency | Partial? |
|-----------|-----------|----------|
| assigned_date | {project_id, emp_id} → assigned_date | No (depends on the combination) |
| role_in_project | {project_id, emp_id} → role_in_project | No (role depends on WHO is assigned to WHICH project) |

#### Material_Supply (PK: supplier_id, material_id)
| Attribute | Dependency | Partial? |
|-----------|-----------|----------|
| price_per_unit | {supplier_id, material_id} → price_per_unit | No (price depends on supplier-material combo) |
| lead_time_days | {supplier_id, material_id} → lead_time_days | No (lead time depends on supplier-material combo) |

**Conclusion:** No partial dependencies exist. All tables satisfy 2NF. ✅

---

## 3NF (Third Normal Form)
> **Requirement:** In 2NF + no transitive dependencies (non-key → non-key).

### Analysis per table:

#### Client
- `client_id → name, email, phone, address, registration_date`
- No attribute depends on another non-key attribute
- ✅ 3NF

#### Project
- `project_id → project_name, client_id, start_date, end_date, budget, status`
- `client_id` is a FK, not a transitive dependency — client details are stored separately in Client table
- ✅ 3NF

#### Employee
- `emp_id → name, role, hourly_rate, contact, hire_date`
- If `role → hourly_rate` existed, that would be transitive. However, **different employees with the same role can have different hourly rates** (e.g., Senior Engineer vs Junior Engineer), so `hourly_rate` depends on `emp_id`, not on `role`
- ✅ 3NF

#### Material
- `material_id → name, unit, current_stock, reorder_level, unit_price`
- No transitive dependencies (unit_price doesn't determine stock, etc.)
- ✅ 3NF

#### Attendance
- `attendance_id → emp_id, project_id, date, hours_worked, overtime_hours`
- No derived data stored (payroll is calculated separately by trigger)
- ✅ 3NF

#### Payroll
- `payroll_id → emp_id, pay_date, hours_regular, hours_overtime, total_amount, payment_status`
- Note: `total_amount` could be derived from `hours_regular × rate + hours_overtime × rate × 1.5`, but it's stored for performance (denormalization trade-off, calculated by trigger, not user input)
- Functionally, this is still 3NF as total_amount depends on the payroll entry itself
- ✅ 3NF (with controlled redundancy via trigger)

**Conclusion:** All tables satisfy 3NF. ✅

---

## BCNF (Boyce-Codd Normal Form)
> **Requirement:** For every non-trivial functional dependency X → Y, X must be a superkey.

### Verification:

| Table | FDs | X is superkey? |
|-------|-----|----------------|
| Client | client_id → all attrs; email → client_id (UNIQUE) | ✅ client_id is PK; email is candidate key |
| Project | project_id → all attrs | ✅ project_id is PK |
| Employee | emp_id → all attrs; contact → emp_id (UNIQUE) | ✅ emp_id is PK; contact is candidate key |
| Material | material_id → all attrs; name → material_id (UNIQUE) | ✅ material_id is PK; name is candidate key |
| Project_Assignment | {project_id, emp_id} → all attrs | ✅ composite PK |
| Material_Usage | usage_id → all attrs | ✅ usage_id is PK |
| Attendance | attendance_id → all attrs; {emp_id, date} → all attrs (UNIQUE) | ✅ Both are superkeys |
| Payroll | payroll_id → all attrs; {emp_id, pay_date} → all attrs (UNIQUE) | ✅ Both are superkeys |
| Supplier | supplier_id → all attrs | ✅ supplier_id is PK |
| Material_Supply | {supplier_id, material_id} → all attrs | ✅ composite PK |

**Conclusion:** All functional dependencies have superkeys as determinants. All tables satisfy BCNF. ✅

---

## Summary

| Normal Form | Status | Proof |
|-------------|--------|-------|
| **1NF** | ✅ Pass | All values atomic, no repeating groups |
| **2NF** | ✅ Pass | No partial dependencies on composite keys |
| **3NF** | ✅ Pass | No transitive dependencies |
| **BCNF** | ✅ Pass | All FD determinants are superkeys |

The database schema is fully normalized to **BCNF**, ensuring minimal redundancy while maintaining data integrity through proper foreign key relationships.
