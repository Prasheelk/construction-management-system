// =====================================================
// Construction Management System - Backend Server
// DBMS CP Project | Node.js + Express + MySQL
// =====================================================

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from parent directory
app.use(express.static(path.join(__dirname, '..')));

// =====================================================
// Database Connection Pool
// =====================================================
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'construction_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true
});

let dbConnected = false;

// Test connection
(async () => {
    try {
        const conn = await pool.getConnection();
        console.log('✅ Connected to MySQL database:', process.env.DB_NAME);
        dbConnected = true;
        conn.release();
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        console.log('⚠️  Server running in DEMO mode (limited functionality)');
    }
})();

// Helper: Execute query with error handling
async function dbQuery(query, params = []) {
    const [rows] = await pool.execute(query, params);
    return rows;
}

// Helper: Execute raw query (for multi-statement / non-parameterized)
async function dbRawQuery(query) {
    const [rows] = await pool.query(query);
    return rows;
}

// =====================================================
// DEMO DATA (fallback when DB is not connected)
// =====================================================
const DEMO = {
    clients: [
        { client_id: 1, name: 'NHAI', email: 'contact@nhai.gov.in', phone: '01123456789', address: 'New Delhi, India', registration_date: '2024-01-01' },
        { client_id: 2, name: 'DMRC', email: 'info@dmrc.org', phone: '01198765432', address: 'Metro Bhawan, New Delhi', registration_date: '2024-01-15' },
        { client_id: 3, name: 'DLF Ltd', email: 'projects@dlf.in', phone: '01244567890', address: 'Gurugram, Haryana', registration_date: '2024-02-01' },
        { client_id: 4, name: 'PWD Maharashtra', email: 'pwd@maharashtra.gov.in', phone: '02223459876', address: 'Mantralaya, Mumbai', registration_date: '2024-02-15' },
        { client_id: 5, name: 'L&T Construction', email: 'lnt@larsentoubro.com', phone: '02212345678', address: 'Mumbai, Maharashtra', registration_date: '2024-03-01' }
    ],
    projects: [
        { project_id: 1, project_name: 'Highway Extension NH-48', client_name: 'NHAI', client_id: 1, budget: 50000000, start_date: '2024-01-15', end_date: '2025-01-15', status: 'In-Progress' },
        { project_id: 2, project_name: 'Metro Station Phase 2', client_name: 'DMRC', client_id: 2, budget: 75000000, start_date: '2024-03-01', end_date: '2025-06-01', status: 'Planning' },
        { project_id: 3, project_name: 'Commercial Complex Cybercity', client_name: 'DLF Ltd', client_id: 3, budget: 120000000, start_date: '2023-11-01', end_date: '2024-12-01', status: 'In-Progress' },
        { project_id: 4, project_name: 'Bridge Rehabilitation Pune', client_name: 'PWD Maharashtra', client_id: 4, budget: 25000000, start_date: '2024-02-10', end_date: '2024-08-10', status: 'Completed' },
        { project_id: 5, project_name: 'Residential Township Thane', client_name: 'L&T Construction', client_id: 5, budget: 200000000, start_date: '2024-05-01', end_date: '2026-05-01', status: 'Planning' }
    ],
    employees: [
        { emp_id: 1, name: 'Rajesh Kumar', role: 'Engineer', contact: '9876543210', hourly_rate: 500, hire_date: '2023-06-15' },
        { emp_id: 2, name: 'Priya Singh', role: 'Supervisor', contact: '9876543211', hourly_rate: 350, hire_date: '2023-08-20' },
        { emp_id: 3, name: 'Amit Sharma', role: 'Manager', contact: '9876543212', hourly_rate: 800, hire_date: '2023-03-10' },
        { emp_id: 4, name: 'Suresh Patel', role: 'Worker', contact: '9876543213', hourly_rate: 200, hire_date: '2023-09-01' },
        { emp_id: 5, name: 'Deepa Verma', role: 'Architect', contact: '9876543214', hourly_rate: 600, hire_date: '2023-07-15' },
        { emp_id: 6, name: 'Vikram Singh', role: 'Engineer', contact: '9876543215', hourly_rate: 550, hire_date: '2023-10-01' },
        { emp_id: 7, name: 'Anita Desai', role: 'Supervisor', contact: '9876543216', hourly_rate: 400, hire_date: '2023-11-15' },
        { emp_id: 8, name: 'Ramesh Yadav', role: 'Worker', contact: '9876543217', hourly_rate: 200, hire_date: '2024-01-10' },
        { emp_id: 9, name: 'Sunil Gupta', role: 'Worker', contact: '9876543218', hourly_rate: 220, hire_date: '2024-02-01' },
        { emp_id: 10, name: 'Meera Joshi', role: 'Engineer', contact: '9876543219', hourly_rate: 480, hire_date: '2024-03-01' }
    ],
    materials: [
        { material_id: 1, name: 'Cement', unit: 'Bags', current_stock: 1250, reorder_level: 200, unit_price: 380 },
        { material_id: 2, name: 'Steel TMT Bars', unit: 'Tons', current_stock: 45, reorder_level: 10, unit_price: 65000 },
        { material_id: 3, name: 'River Sand', unit: 'Cubic Meter', current_stock: 320, reorder_level: 50, unit_price: 1200 },
        { material_id: 4, name: 'Red Bricks', unit: 'Pieces', current_stock: 8500, reorder_level: 2000, unit_price: 8 },
        { material_id: 5, name: 'Exterior Paint', unit: 'Liters', current_stock: 15, reorder_level: 20, unit_price: 280 },
        { material_id: 6, name: 'Gravel', unit: 'Cubic Meter', current_stock: 180, reorder_level: 30, unit_price: 950 },
        { material_id: 7, name: 'Teak Wood', unit: 'Cubic Feet', current_stock: 500, reorder_level: 100, unit_price: 450 },
        { material_id: 8, name: 'Tempered Glass', unit: 'Square Meter', current_stock: 75, reorder_level: 25, unit_price: 850 }
    ],
    suppliers: [
        { supplier_id: 1, company_name: 'BuildMart Supplies', contact_person: 'Ramesh Agarwal', phone: '9812345678', email: 'sales@buildmart.com', address: 'Karol Bagh, New Delhi' },
        { supplier_id: 2, company_name: 'Steel Authority India', contact_person: 'Vikram Mehta', phone: '9823456789', email: 'vikram@steelauthority.com', address: 'Andheri East, Mumbai' },
        { supplier_id: 3, company_name: 'UltraTech Cement Corp', contact_person: 'Suresh Kumar', phone: '9834567890', email: 'suresh@ultratechcement.com', address: 'T. Nagar, Chennai' },
        { supplier_id: 4, company_name: 'Timber World India', contact_person: 'Anil Sharma', phone: '9845678901', email: 'anil@timberworld.com', address: 'Whitefield, Bangalore' }
    ]
};

// =====================================================
// HEALTH CHECK
// =====================================================
app.get('/api/health', async (req, res) => {
    try {
        if (dbConnected) {
            const conn = await pool.getConnection();
            conn.release();
            res.json({ status: 'connected', database: process.env.DB_NAME });
        } else {
            res.json({ status: 'disconnected', mode: 'demo' });
        }
    } catch (err) {
        dbConnected = false;
        res.json({ status: 'disconnected', mode: 'demo' });
    }
});

// =====================================================
// DASHBOARD ROUTES
// =====================================================
app.get('/api/dashboard/stats', async (req, res) => {
    if (!dbConnected) {
        return res.json({
            totalProjects: 5, activeEmployees: 10, totalBudget: 170000000,
            lowStockAlerts: 1, completedProjects: 1, ongoingProjects: 2
        });
    }
    try {
        const [rows] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM Project) as totalProjects,
                (SELECT COUNT(*) FROM Employee) as activeEmployees,
                (SELECT COALESCE(SUM(budget), 0) FROM Project WHERE status = 'In-Progress') as totalBudget,
                (SELECT COUNT(*) FROM Material WHERE current_stock <= reorder_level) as lowStockAlerts,
                (SELECT COUNT(*) FROM Project WHERE status = 'Completed') as completedProjects,
                (SELECT COUNT(*) FROM Project WHERE status = 'In-Progress') as ongoingProjects
        `);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/dashboard/engineer-stats', async (req, res) => {
    if (!dbConnected) {
        return res.json({ assignedProjects: 2, pendingTasks: 5, materialRequests: 3, todayAttendance: 'Present' });
    }
    try {
        const [rows] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM Project_Assignment WHERE emp_id = 1) as assignedProjects,
                (SELECT COUNT(*) FROM Material WHERE current_stock <= reorder_level) as pendingTasks,
                3 as materialRequests,
                'Present' as todayAttendance
        `);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/dashboard/supervisor-stats', async (req, res) => {
    if (!dbConnected) {
        return res.json({ teamMembers: 8, presentToday: 7, siteProgress: 65, safetyIncidents: 0 });
    }
    try {
        const [rows] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM Employee WHERE role IN ('Worker', 'Supervisor')) as teamMembers,
                (SELECT COUNT(DISTINCT emp_id) FROM Attendance WHERE date = CURDATE()) as presentToday,
                65 as siteProgress,
                0 as safetyIncidents
        `);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/dashboard/budget-chart', async (req, res) => {
    if (!dbConnected) {
        return res.json([
            { status: 'In-Progress', total_budget: 170000000, count: 2 },
            { status: 'Planning', total_budget: 275000000, count: 2 },
            { status: 'Completed', total_budget: 25000000, count: 1 }
        ]);
    }
    try {
        const rows = await dbQuery(`
            SELECT status, SUM(budget) as total_budget, COUNT(*) as count
            FROM Project GROUP BY status ORDER BY total_budget DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// CLIENT ROUTES
// =====================================================
app.get('/api/clients', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.clients);
    try {
        const rows = await dbQuery('SELECT * FROM Client ORDER BY client_id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/clients', async (req, res) => {
    if (!dbConnected) return res.json({ id: Date.now(), message: 'Client added (Demo Mode)' });
    try {
        const { name, email, phone, address } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Client (name, email, phone, address) VALUES (?, ?, ?, ?)',
            [name, email, phone, address]
        );
        res.json({ id: result.insertId, message: 'Client added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// PROJECT ROUTES
// =====================================================
app.get('/api/projects', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.projects);
    try {
        const rows = await dbQuery(`
            SELECT p.*, c.name as client_name 
            FROM Project p 
            LEFT JOIN Client c ON p.client_id = c.client_id
            ORDER BY p.project_id DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/projects', async (req, res) => {
    if (!dbConnected) return res.json({ id: Date.now(), message: 'Project created (Demo Mode)' });
    try {
        const { project_name, client_id, start_date, end_date, budget, status } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Project (project_name, client_id, start_date, end_date, budget, status) VALUES (?, ?, ?, ?, ?, ?)',
            [project_name, client_id, start_date, end_date || null, budget, status || 'Planning']
        );
        res.json({ id: result.insertId, message: 'Project created successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/projects/:id', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Project updated (Demo Mode)' });
    try {
        const { project_name, client_id, start_date, end_date, budget, status } = req.body;
        await pool.execute(
            'UPDATE Project SET project_name=?, client_id=?, start_date=?, end_date=?, budget=?, status=? WHERE project_id=?',
            [project_name, client_id, start_date, end_date || null, budget, status, req.params.id]
        );
        res.json({ message: 'Project updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/projects/:id', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Project deleted (Demo Mode)' });
    try {
        await pool.execute('DELETE FROM Project WHERE project_id = ?', [req.params.id]);
        res.json({ message: 'Project deleted. CASCADE removed related assignments.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Budget Analysis (GROUP BY with aggregate functions)
app.get('/api/projects/budget-analysis', async (req, res) => {
    if (!dbConnected) {
        return res.json([
            { status: 'In-Progress', project_count: 2, total_budget: 170000000, avg_budget: 85000000, min_budget: 50000000, max_budget: 120000000 },
            { status: 'Planning', project_count: 2, total_budget: 275000000, avg_budget: 137500000, min_budget: 75000000, max_budget: 200000000 },
            { status: 'Completed', project_count: 1, total_budget: 25000000, avg_budget: 25000000, min_budget: 25000000, max_budget: 25000000 }
        ]);
    }
    try {
        const rows = await dbQuery(`
            SELECT 
                status,
                COUNT(*) as project_count,
                SUM(budget) as total_budget,
                AVG(budget) as avg_budget,
                MIN(budget) as min_budget,
                MAX(budget) as max_budget
            FROM Project
            GROUP BY status
            ORDER BY total_budget DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Project summary view
app.get('/api/projects/summary', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.projects);
    try {
        const rows = await dbQuery('SELECT * FROM v_project_summary');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Assign employee to project via stored procedure
app.post('/api/projects/assign', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Employee assigned (Demo Mode)' });
    try {
        const { project_id, emp_id, role_in_project } = req.body;
        await pool.execute(
            'CALL sp_assign_employee(?, ?, ?, @status)',
            [project_id, emp_id, role_in_project]
        );
        const [status] = await pool.query('SELECT @status as status');
        const msg = status[0].status;
        if (msg && msg.startsWith('Error')) {
            return res.status(400).json({ error: msg });
        }
        res.json({ message: msg || 'Employee assigned successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// EMPLOYEE ROUTES
// =====================================================
app.get('/api/employees', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.employees);
    try {
        const rows = await dbQuery('SELECT * FROM Employee ORDER BY emp_id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/employees', async (req, res) => {
    if (!dbConnected) return res.json({ id: Date.now(), message: 'Employee added (Demo Mode)' });
    try {
        const { name, role, contact, hourly_rate } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Employee (name, role, contact, hourly_rate) VALUES (?, ?, ?, ?)',
            [name, role, contact, hourly_rate]
        );
        res.json({ id: result.insertId, message: 'Employee added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/employees/:id', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Employee updated (Demo Mode)' });
    try {
        const { name, role, contact, hourly_rate } = req.body;
        await pool.execute(
            'UPDATE Employee SET name=?, role=?, contact=?, hourly_rate=? WHERE emp_id=?',
            [name, role, contact, hourly_rate, req.params.id]
        );
        res.json({ message: 'Employee updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/employees/:id', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Employee deleted (Demo Mode)' });
    try {
        await pool.execute('DELETE FROM Employee WHERE emp_id = ?', [req.params.id]);
        res.json({ message: 'Employee deleted. CASCADE removed related records.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Role distribution (GROUP BY with COUNT, AVG)
app.get('/api/employees/role-distribution', async (req, res) => {
    if (!dbConnected) {
        return res.json([
            { role: 'Engineer', emp_count: 3, avg_rate: 510 },
            { role: 'Supervisor', emp_count: 2, avg_rate: 375 },
            { role: 'Worker', emp_count: 3, avg_rate: 207 },
            { role: 'Manager', emp_count: 1, avg_rate: 800 },
            { role: 'Architect', emp_count: 1, avg_rate: 600 }
        ]);
    }
    try {
        const rows = await dbQuery(`
            SELECT role, COUNT(*) as emp_count, ROUND(AVG(hourly_rate), 2) as avg_rate
            FROM Employee GROUP BY role ORDER BY emp_count DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Employee payroll view (BUG FIX: was referencing non-existent v_employee_payroll)
app.get('/api/employees/payroll-summary', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery('SELECT * FROM v_employee_payroll');
        res.json(rows);
    } catch (err) {
        // Fallback if view not created yet
        try {
            const rows = await dbQuery(`SELECT e.emp_id, e.name, e.role, e.hourly_rate,
                COUNT(DISTINCT p.pay_date) AS days_worked, COALESCE(SUM(p.total_amount),0) AS total_earnings,
                p.payment_status FROM Employee e LEFT JOIN Payroll p ON e.emp_id = p.emp_id
                GROUP BY e.emp_id, e.name, e.role, e.hourly_rate, p.payment_status ORDER BY total_earnings DESC`);
            res.json(rows);
        } catch (e2) { res.status(500).json({ error: e2.message }); }
    }
});

// =====================================================
// MATERIAL ROUTES
// =====================================================
app.get('/api/materials', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.materials);
    try {
        const rows = await dbQuery('SELECT * FROM Material ORDER BY material_id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/materials', async (req, res) => {
    if (!dbConnected) return res.json({ id: Date.now(), message: 'Material added (Demo Mode)' });
    try {
        const { name, unit, current_stock, reorder_level, unit_price } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO Material (name, unit, current_stock, reorder_level, unit_price) VALUES (?, ?, ?, ?, ?)',
            [name, unit, current_stock, reorder_level, unit_price]
        );
        res.json({ id: result.insertId, message: 'Material added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/materials/:id', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Material updated (Demo Mode)' });
    try {
        const { name, unit, current_stock, reorder_level, unit_price } = req.body;
        await pool.execute(
            'UPDATE Material SET name=?, unit=?, current_stock=?, reorder_level=?, unit_price=? WHERE material_id=?',
            [name, unit, current_stock, reorder_level, unit_price, req.params.id]
        );
        res.json({ message: 'Material updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Material usage (triggers stock update)
app.post('/api/materials/usage', async (req, res) => {
    if (!dbConnected) {
        return res.json({ message: 'Material usage recorded (Demo Mode). Trigger would update stock.' });
    }
    try {
        const { project_id, material_id, quantity_used } = req.body;
        
        // Get stock BEFORE
        const [before] = await pool.execute(
            'SELECT current_stock FROM Material WHERE material_id = ?', [material_id]
        );
        const stockBefore = before[0]?.current_stock || 0;
        
        // Insert usage - triggers fire here
        await pool.execute(
            'INSERT INTO Material_Usage (project_id, material_id, quantity_used) VALUES (?, ?, ?)',
            [project_id, material_id, quantity_used]
        );
        
        // Get stock AFTER
        const [after] = await pool.execute(
            'SELECT current_stock FROM Material WHERE material_id = ?', [material_id]
        );
        const stockAfter = after[0]?.current_stock || 0;
        
        res.json({ 
            message: 'Material usage recorded. Trigger updated stock.',
            stockBefore: parseFloat(stockBefore),
            stockAfter: parseFloat(stockAfter),
            quantityUsed: parseFloat(quantity_used),
            triggerFired: true
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Material analysis (aggregate functions)
app.get('/api/materials/analysis', async (req, res) => {
    if (!dbConnected) {
        return res.json({
            totalStockValue: 850000, totalMaterials: 8, lowStockCount: 1, avgUnitPrice: 8250,
            consumption: [
                { material_name: 'Cement', total_quantity: 550, unit: 'Bags', total_cost: 209000, project_count: 3 },
                { material_name: 'Steel TMT Bars', total_quantity: 16, unit: 'Tons', total_cost: 1040000, project_count: 2 }
            ]
        });
    }
    try {
        const [summary] = await pool.query(`
            SELECT 
                COALESCE(SUM(current_stock * unit_price), 0) as totalStockValue,
                COUNT(*) as totalMaterials,
                SUM(CASE WHEN current_stock <= reorder_level THEN 1 ELSE 0 END) as lowStockCount,
                ROUND(AVG(unit_price), 2) as avgUnitPrice
            FROM Material
        `);
        
        const consumption = await dbQuery(`
            SELECT 
                m.name as material_name,
                m.unit,
                SUM(mu.quantity_used) as total_quantity,
                SUM(mu.quantity_used * m.unit_price) as total_cost,
                COUNT(DISTINCT mu.project_id) as project_count
            FROM Material_Usage mu
            JOIN Material m ON mu.material_id = m.material_id
            GROUP BY m.material_id, m.name, m.unit
            ORDER BY total_cost DESC
        `);
        
        res.json({ ...summary[0], consumption });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Material stock status view
app.get('/api/materials/stock-status', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.materials);
    try {
        const rows = await dbQuery('SELECT * FROM v_material_stock_status');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Low stock report via stored procedure
app.get('/api/materials/low-stock', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbRawQuery('CALL sp_low_stock_report()');
        res.json(rows[0] || []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// SUPPLIER ROUTES
// =====================================================
app.get('/api/suppliers', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.suppliers);
    try {
        const rows = await dbQuery('SELECT * FROM Supplier ORDER BY supplier_id');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// ATTENDANCE ROUTES (FIXED + ENHANCED)
// =====================================================
app.get('/api/attendance/:date', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery(
            `SELECT a.*, e.name as emp_name, e.role as emp_role, p.project_name 
             FROM Attendance a JOIN Employee e ON a.emp_id = e.emp_id 
             JOIN Project p ON a.project_id = p.project_id WHERE a.date = ?`,
            [req.params.date]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// FIX: Added status field, check_in/out times, remarks
app.post('/api/attendance', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Attendance recorded (Demo Mode)' });
    try {
        const { emp_id, project_id, date, hours_worked, overtime_hours, status, check_in_time, check_out_time, remarks } = req.body;
        await pool.execute(
            `INSERT INTO Attendance (emp_id, project_id, date, status, hours_worked, overtime_hours, check_in_time, check_out_time, remarks) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE 
                hours_worked = VALUES(hours_worked), overtime_hours = VALUES(overtime_hours),
                project_id = VALUES(project_id), status = VALUES(status),
                check_in_time = VALUES(check_in_time), check_out_time = VALUES(check_out_time),
                remarks = VALUES(remarks)`,
            [emp_id, project_id, date, status || 'Present', hours_worked, overtime_hours || 0, check_in_time || null, check_out_time || null, remarks || null]
        );
        res.json({ message: 'Attendance recorded. Payroll auto-calculated via trigger.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// FIX Bug#2: DELETE attendance record
app.delete('/api/attendance/:id', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Attendance deleted (Demo Mode)' });
    try {
        await pool.execute('DELETE FROM Attendance WHERE attendance_id = ?', [req.params.id]);
        res.json({ message: 'Attendance deleted. Payroll record also removed.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// NEW: Attendance summary view
app.get('/api/attendance-summary', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery('SELECT * FROM v_attendance_summary');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// NEW: Absent employees for a date (NOT EXISTS)
app.get('/api/attendance-absent/:date', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery(
            `SELECT e.emp_id, e.name, e.role, e.department FROM Employee e 
             WHERE NOT EXISTS (SELECT 1 FROM Attendance a WHERE a.emp_id = e.emp_id AND a.date = ?)`,
            [req.params.date]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// NEW: Attendance history for employee
app.get('/api/attendance-history/:empId', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery(
            `SELECT a.*, p.project_name FROM Attendance a 
             JOIN Project p ON a.project_id = p.project_id 
             WHERE a.emp_id = ? ORDER BY a.date DESC LIMIT 30`,
            [req.params.empId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// NEW: Daily attendance report view
app.get('/api/attendance-daily-report', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery('SELECT * FROM v_daily_attendance_report LIMIT 30');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// PAYROLL ROUTES
// =====================================================
app.get('/api/payroll', async (req, res) => {
    if (!dbConnected) {
        return res.json([
            { name: 'Rajesh Kumar', role: 'Engineer', days_worked: 4, hours_regular: 32, hours_overtime: 5, total_amount: 19750, payment_status: 'Pending' },
            { name: 'Priya Singh', role: 'Supervisor', days_worked: 3, hours_regular: 24, hours_overtime: 3, total_amount: 9975, payment_status: 'Pending' },
            { name: 'Amit Sharma', role: 'Manager', days_worked: 4, hours_regular: 32, hours_overtime: 6, total_amount: 32800, payment_status: 'Pending' }
        ]);
    }
    try {
        const rows = await dbQuery(`
            SELECT 
                e.name, e.role, e.hourly_rate,
                COUNT(DISTINCT p.pay_date) as days_worked,
                SUM(p.hours_regular) as hours_regular,
                SUM(p.hours_overtime) as hours_overtime,
                SUM(p.total_amount) as total_amount,
                p.payment_status
            FROM Payroll p
            JOIN Employee e ON p.emp_id = e.emp_id
            GROUP BY e.emp_id, e.name, e.role, e.hourly_rate, p.payment_status
            ORDER BY total_amount DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// SQL DEMO ROUTES
// =====================================================

// Execute SELECT queries (read-only)
app.post('/api/sql/execute', async (req, res) => {
    if (!dbConnected) {
        return res.json({ data: [{ message: 'Demo Mode - Connect to MySQL database for SQL execution' }] });
    }
    try {
        const { query } = req.body;
        const command = query.trim().split(/\s+/)[0].toUpperCase();
        
        if (!['SELECT', 'SHOW', 'DESCRIBE', 'EXPLAIN', 'DESC'].includes(command)) {
            return res.status(403).json({ error: 'Only read-only queries allowed: SELECT, SHOW, DESCRIBE, EXPLAIN' });
        }
        
        const [rows] = await pool.query(query);
        res.json({ data: rows, rowCount: Array.isArray(rows) ? rows.length : 0 });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Execute stored procedure
app.post('/api/sql/call-procedure', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo Mode' }] });
    try {
        const { procedure, params } = req.body;
        const allowed = ['sp_get_project_details', 'sp_low_stock_report', 'sp_monthly_payroll'];
        if (!allowed.includes(procedure)) {
            return res.status(403).json({ error: 'Procedure not allowed' });
        }
        
        const placeholders = params ? params.map(() => '?').join(', ') : '';
        let callQuery = `CALL ${procedure}(${placeholders}`;
        
        // Add OUT parameters
        if (procedure === 'sp_get_project_details') {
            callQuery += ', @p_total_employees, @p_material_cost, @p_labor_cost)';
        } else if (procedure === 'sp_monthly_payroll') {
            callQuery += ', @p_total_payroll)';
        } else {
            callQuery += ')';
        }
        
        const [rows] = await pool.query(callQuery, params || []);
        res.json({ data: rows[0] || rows, rowCount: Array.isArray(rows[0]) ? rows[0].length : 0 });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Transaction demo
app.post('/api/sql/transaction-demo', async (req, res) => {
    if (!dbConnected) {
        return res.json({ 
            steps: [
                { step: 1, action: 'START TRANSACTION', status: 'OK' },
                { step: 2, action: 'SAVEPOINT sp_test', status: 'OK' },
                { step: 3, action: 'INSERT test data', status: 'OK' },
                { step: 4, action: 'ROLLBACK TO SAVEPOINT sp_test', status: 'OK' },
                { step: 5, action: 'COMMIT (no changes)', status: 'OK' }
            ],
            result: 'Transaction executed. ROLLBACK to savepoint preserved data integrity.'
        });
    }

    const conn = await pool.getConnection();
    try {
        const { action } = req.body;
        const steps = [];
        
        if (action === 'rollback') {
            // Get initial stock
            const [before] = await conn.execute('SELECT current_stock FROM Material WHERE material_id = 1');
            steps.push({ step: 1, action: 'Read initial Cement stock', value: before[0].current_stock, status: 'OK' });
            
            await conn.beginTransaction();
            steps.push({ step: 2, action: 'START TRANSACTION', status: 'OK' });
            
            // Create savepoint
            await conn.query('SAVEPOINT sp_demo_test');
            steps.push({ step: 3, action: 'SAVEPOINT sp_demo_test', status: 'OK' });
            
            // Try to make a change
            await conn.execute('UPDATE Material SET current_stock = current_stock + 100 WHERE material_id = 1');
            const [during] = await conn.execute('SELECT current_stock FROM Material WHERE material_id = 1');
            steps.push({ step: 4, action: 'UPDATE stock +100 (temporary)', value: during[0].current_stock, status: 'OK' });
            
            // Rollback to savepoint
            await conn.query('ROLLBACK TO SAVEPOINT sp_demo_test');
            steps.push({ step: 5, action: 'ROLLBACK TO SAVEPOINT sp_demo_test', status: 'ROLLED BACK' });
            
            await conn.commit();
            steps.push({ step: 6, action: 'COMMIT (changes undone)', status: 'OK' });
            
            // Verify
            const [after] = await conn.execute('SELECT current_stock FROM Material WHERE material_id = 1');
            steps.push({ step: 7, action: 'Verify stock unchanged', value: after[0].current_stock, status: 'VERIFIED' });
            
            res.json({ steps, result: 'ROLLBACK successful! Stock unchanged despite UPDATE.' });
        } else {
            // Commit demo
            const [before] = await conn.execute('SELECT current_stock FROM Material WHERE material_id = 1');
            steps.push({ step: 1, action: 'Read initial Cement stock', value: before[0].current_stock, status: 'OK' });
            
            await conn.beginTransaction();
            steps.push({ step: 2, action: 'START TRANSACTION', status: 'OK' });
            
            await conn.execute('UPDATE Material SET current_stock = current_stock + 10 WHERE material_id = 1');
            steps.push({ step: 3, action: 'UPDATE stock +10 (Cement restock)', status: 'OK' });
            
            await conn.commit();
            steps.push({ step: 4, action: 'COMMIT', status: 'COMMITTED' });
            
            const [after] = await conn.execute('SELECT current_stock FROM Material WHERE material_id = 1');
            steps.push({ step: 5, action: 'Verify stock increased', value: after[0].current_stock, status: 'VERIFIED' });
            
            res.json({ steps, result: 'COMMIT successful! Stock increased by 10 units.' });
        }
    } catch (err) {
        await conn.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        conn.release();
    }
});

// Index performance demo (EXPLAIN)
app.post('/api/sql/index-demo', async (req, res) => {
    if (!dbConnected) {
        return res.json({
            withoutIndex: { type: 'ALL', rows: 10, Extra: 'Using where' },
            withIndex: { type: 'ref', rows: 3, Extra: 'Using index condition' },
            improvement: 'Index reduced scan from 10 rows to 3 rows (70% improvement)'
        });
    }
    try {
        // EXPLAIN a query using an index
        const explainWithIndex = await dbQuery("EXPLAIN SELECT * FROM Project WHERE status = 'In-Progress'");
        const explainJoin = await dbQuery("EXPLAIN SELECT p.*, c.name FROM Project p JOIN Client c ON p.client_id = c.client_id WHERE p.status = 'In-Progress'");
        const showIndexes = await dbQuery("SHOW INDEX FROM Project");
        
        res.json({
            explainSimple: explainWithIndex,
            explainJoin: explainJoin,
            indexes: showIndexes,
            improvement: 'Indexes on status and client_id enable efficient lookup vs full table scan'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Window functions demo
app.get('/api/sql/window-functions', async (req, res) => {
    if (!dbConnected) {
        return res.json({
            ranking: [
                { rank_num: 1, dense_rank_num: 1, row_num: 1, material_name: 'Steel TMT Bars', total_cost: 1040000 },
                { rank_num: 2, dense_rank_num: 2, row_num: 2, material_name: 'Cement', total_cost: 209000 },
                { rank_num: 3, dense_rank_num: 3, row_num: 3, material_name: 'River Sand', total_cost: 156000 }
            ],
            lagLead: [
                { project_name: 'Highway Extension', budget: 50000000, prev_budget: null, next_budget: 75000000 },
                { project_name: 'Metro Station', budget: 75000000, prev_budget: 50000000, next_budget: 120000000 }
            ]
        });
    }
    try {
        const ranking = await dbQuery(`
            SELECT 
                RANK() OVER (ORDER BY SUM(mu.quantity_used * m.unit_price) DESC) as rank_num,
                DENSE_RANK() OVER (ORDER BY SUM(mu.quantity_used * m.unit_price) DESC) as dense_rank_num,
                ROW_NUMBER() OVER (ORDER BY SUM(mu.quantity_used * m.unit_price) DESC) as row_num,
                m.name as material_name,
                SUM(mu.quantity_used) as total_quantity,
                SUM(mu.quantity_used * m.unit_price) as total_cost
            FROM Material_Usage mu
            JOIN Material m ON mu.material_id = m.material_id
            GROUP BY m.material_id, m.name
        `);
        
        const lagLead = await dbQuery(`
            SELECT 
                project_name,
                budget,
                LAG(budget, 1) OVER (ORDER BY start_date) as prev_project_budget,
                LEAD(budget, 1) OVER (ORDER BY start_date) as next_project_budget,
                budget - LAG(budget, 1) OVER (ORDER BY start_date) as budget_change
            FROM Project
            ORDER BY start_date
        `);
        
        res.json({ ranking, lagLead });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Complex queries demo
app.get('/api/sql/complex-queries', async (req, res) => {
    if (!dbConnected) return res.json({ message: 'Connect to database to run complex queries' });
    try {
        // Correlated subquery: employees earning above role average
        const aboveAvg = await dbQuery(`
            SELECT e.name, e.role, e.hourly_rate,
                (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role) as role_avg
            FROM Employee e
            WHERE e.hourly_rate > (SELECT AVG(e2.hourly_rate) FROM Employee e2 WHERE e2.role = e.role)
        `);
        
        // RIGHT JOIN: All projects with their employees (even unassigned)
        const rightJoin = await dbQuery(`
            SELECT p.project_name, p.status, e.name as employee, pa.role_in_project
            FROM Employee e
            RIGHT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id
            RIGHT JOIN Project p ON pa.project_id = p.project_id
        `);
        
        // SELF JOIN simulation: employees with same role
        const selfJoin = await dbQuery(`
            SELECT e1.name as employee1, e2.name as employee2, e1.role
            FROM Employee e1
            JOIN Employee e2 ON e1.role = e2.role AND e1.emp_id < e2.emp_id
            ORDER BY e1.role
        `);
        
        res.json({ aboveAvg, rightJoin, selfJoin });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// REPORTS ROUTES
// =====================================================
app.get('/api/reports/project-summary', async (req, res) => {
    if (!dbConnected) return res.json(DEMO.projects);
    try {
        const rows = await dbQuery('SELECT * FROM v_project_summary');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/reports/employee-payroll', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery('SELECT * FROM v_employee_payroll ORDER BY total_earnings DESC');
        res.json(rows);
    } catch (err) {
        // Fallback query if view missing
        try {
            const rows = await dbQuery(`SELECT e.emp_id, e.name, e.role, e.hourly_rate,
                COUNT(DISTINCT p.pay_date) AS days_worked, COALESCE(SUM(p.total_amount),0) AS total_earnings,
                p.payment_status FROM Employee e LEFT JOIN Payroll p ON e.emp_id = p.emp_id
                GROUP BY e.emp_id, e.name, e.role, e.hourly_rate, p.payment_status ORDER BY total_earnings DESC`);
            res.json(rows);
        } catch (e2) { res.status(500).json({ error: e2.message }); }
    }
});

app.get('/api/reports/material-consumption', async (req, res) => {
    if (!dbConnected) return res.json([]);
    try {
        const rows = await dbQuery(`
            SELECT 
                m.name as material_name, m.unit,
                SUM(mu.quantity_used) as total_used,
                SUM(mu.quantity_used * m.unit_price) as total_cost,
                COUNT(DISTINCT mu.project_id) as project_count,
                RANK() OVER (ORDER BY SUM(mu.quantity_used * m.unit_price) DESC) as cost_rank
            FROM Material_Usage mu
            JOIN Material m ON mu.material_id = m.material_id
            GROUP BY m.material_id, m.name, m.unit
            ORDER BY total_cost DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// =====================================================
// NEW SQL CONCEPT DEMO ROUTES
// =====================================================

// CURSOR demo (batch payroll)
app.get('/api/sql/cursor-demo', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo: CURSOR iterates over employees to batch-process payroll' }] });
    try {
        const [rows] = await pool.query('CALL sp_batch_payroll_process(3, 2024, @cnt, @amt)');
        const [out] = await pool.query('SELECT @cnt AS processed, @amt AS total');
        res.json({ data: rows[0] || [], outParams: out[0] });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// CTE demo
app.get('/api/sql/cte-demo', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo: CTE provides readable sub-result-sets' }] });
    try {
        const data = await dbQuery(`
            WITH emp_stats AS (
                SELECT e.emp_id, e.name, e.role, COUNT(a.attendance_id) AS days,
                    COALESCE(SUM(a.hours_worked),0) AS hours
                FROM Employee e LEFT JOIN Attendance a ON e.emp_id = a.emp_id
                GROUP BY e.emp_id, e.name, e.role
            ), ranked AS (
                SELECT *, RANK() OVER (ORDER BY hours DESC) AS hrs_rank FROM emp_stats
            )
            SELECT * FROM ranked ORDER BY hrs_rank`);
        res.json({ data });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UNION demo
app.get('/api/sql/union-demo', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo: UNION combines result sets' }] });
    try {
        const data = await dbQuery(`
            SELECT 'PROJECT' AS type, project_name AS name, CAST(budget AS CHAR) AS value FROM Project
            UNION ALL
            SELECT 'EMPLOYEE', name, CAST(hourly_rate AS CHAR) FROM Employee
            UNION ALL
            SELECT 'MATERIAL', name, CAST(current_stock AS CHAR) FROM Material
            ORDER BY type, name`);
        res.json({ data });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// EXISTS / NOT EXISTS demo
app.get('/api/sql/exists-demo', async (req, res) => {
    if (!dbConnected) return res.json({ withAttendance: [], withoutAttendance: [] });
    try {
        const withAtt = await dbQuery(`SELECT e.emp_id, e.name, e.role FROM Employee e
            WHERE EXISTS (SELECT 1 FROM Attendance a WHERE a.emp_id = e.emp_id)`);
        const withoutAtt = await dbQuery(`SELECT e.emp_id, e.name, e.role FROM Employee e
            WHERE NOT EXISTS (SELECT 1 FROM Attendance a WHERE a.emp_id = e.emp_id)`);
        res.json({ withAttendance: withAtt, withoutAttendance: withoutAtt });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ANY/ALL demo
app.get('/api/sql/any-all-demo', async (req, res) => {
    if (!dbConnected) return res.json({ anyResult: [], allResult: [] });
    try {
        const anyR = await dbQuery(`SELECT emp_id, name, role, hourly_rate FROM Employee
            WHERE hourly_rate > ANY (SELECT hourly_rate FROM Employee WHERE role='Worker') AND role != 'Worker'`);
        const allR = await dbQuery(`SELECT emp_id, name, role, hourly_rate FROM Employee
            WHERE hourly_rate > ALL (SELECT hourly_rate FROM Employee WHERE role='Worker') AND role != 'Worker'`);
        res.json({ anyResult: anyR, allResult: allR });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// String Functions demo
app.get('/api/sql/string-functions', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo mode' }] });
    try {
        const data = await dbQuery(`SELECT emp_id, name, UPPER(name) AS upper_name, LOWER(name) AS lower_name,
            LENGTH(name) AS name_length, REVERSE(name) AS reversed,
            CONCAT(LPAD(emp_id,5,'0'),'-',UPPER(SUBSTRING(role,1,3))) AS emp_code,
            SUBSTRING(name, 1, LOCATE(' ', name)-1) AS first_name
            FROM Employee ORDER BY emp_id`);
        res.json({ data });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UDF demo
app.get('/api/sql/udf-demo', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo mode' }] });
    try {
        const data = await dbQuery(`SELECT e.emp_id, e.name, e.hourly_rate,
            fn_calc_gross_pay(e.hourly_rate, 8, 2) AS sample_gross_pay,
            fn_employee_label(e.emp_id) AS employee_label,
            fn_format_inr(e.hourly_rate * 8 * 22) AS monthly_salary_formatted
            FROM Employee e ORDER BY e.emp_id`);
        res.json({ data });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Audit Log
app.get('/api/sql/audit-log', async (req, res) => {
    if (!dbConnected) return res.json({ data: [], summary: [] });
    try {
        const data = await dbQuery('SELECT * FROM Audit_Log ORDER BY changed_at DESC LIMIT 50');
        const summary = await dbQuery(`SELECT table_name, operation, COUNT(*) AS cnt
            FROM Audit_Log GROUP BY table_name, operation ORDER BY cnt DESC`);
        res.json({ data, summary });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// CROSS JOIN demo
app.get('/api/sql/cross-join-demo', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo mode' }] });
    try {
        const data = await dbQuery(`SELECT e.name AS employee, p.project_name AS project,
            CASE WHEN pa.emp_id IS NOT NULL THEN 'Assigned' ELSE 'Not Assigned' END AS status
            FROM Employee e CROSS JOIN Project p
            LEFT JOIN Project_Assignment pa ON e.emp_id = pa.emp_id AND p.project_id = pa.project_id
            ORDER BY e.name, p.project_name LIMIT 50`);
        res.json({ data });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// DCL demo (read-only, shows concepts)
app.get('/api/sql/dcl-demo', async (req, res) => {
    res.json({
        concepts: [
            { command: 'GRANT SELECT ON construction_db.* TO \'engineer\'@\'localhost\';', description: 'Give read access to engineer role' },
            { command: 'GRANT INSERT, UPDATE ON Attendance TO \'supervisor\'@\'localhost\';', description: 'Supervisors can manage attendance' },
            { command: 'REVOKE DELETE ON Project FROM \'engineer\'@\'localhost\';', description: 'Prevent engineers from deleting projects' },
            { command: 'GRANT EXECUTE ON PROCEDURE sp_low_stock_report TO \'supervisor\'@\'localhost\';', description: 'Allow procedure execution' },
            { command: 'SHOW GRANTS FOR CURRENT_USER();', description: 'View current user privileges' }
        ],
        note: 'DCL commands (GRANT/REVOKE) require admin privileges. Shown here for demonstration.'
    });
});

// ALTER TABLE demo (read-only, shows what was done)
app.get('/api/sql/alter-table-demo', async (req, res) => {
    if (!dbConnected) return res.json({ data: [{ message: 'Demo mode' }] });
    try {
        const empCols = await dbQuery('DESCRIBE Employee');
        const projCols = await dbQuery('DESCRIBE Project');
        res.json({
            alterStatements: [
                'ALTER TABLE Employee ADD COLUMN email VARCHAR(100) DEFAULT NULL AFTER contact;',
                'ALTER TABLE Employee ADD COLUMN department VARCHAR(50) DEFAULT \'General\' AFTER role;',
                'ALTER TABLE Project ADD COLUMN priority ENUM(\'Low\',\'Medium\',\'High\',\'Critical\') DEFAULT \'Medium\';',
                'ALTER TABLE Project ADD COLUMN completion_percentage DECIMAL(5,2) DEFAULT 0;'
            ],
            employeeColumns: empCols, projectColumns: projCols
        });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// =====================================================
// CATCH-ALL & START SERVER
// =====================================================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`\n╔════════════════════════════════════════════════════════════╗`);
    console.log(`║     🏗️  CONSTRUCTION MANAGEMENT SYSTEM - DBMS CP          ║`);
    console.log(`╠════════════════════════════════════════════════════════════╣`);
    console.log(`║  🚀 Server running at: http://localhost:${PORT}              ║`);
    console.log(`║  📊 Open this URL in your browser                          ║`);
    console.log(`║  💾 Database: ${(process.env.DB_NAME || 'construction_db').padEnd(38)}    ║`);
    console.log(`╚════════════════════════════════════════════════════════════╝\n`);
});