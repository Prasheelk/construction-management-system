// =====================================================
// Construction Management System - Core Application
// DBMS CP Project | Main App Controller
// =====================================================

const API_BASE_URL = 'http://localhost:3000/api';
let currentUser = null;
let currentRole = null;
let chartInstances = {};

// =====================================================
// INITIALIZATION
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
    checkDBConnection();
});

// =====================================================
// DATABASE CONNECTION CHECK
// =====================================================
async function checkDBConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        
        if (data.status === 'connected') {
            document.getElementById('dbStatus').classList.add('connected');
            document.getElementById('dbStatusText').textContent = 'MySQL Connected';
        } else {
            document.getElementById('dbStatusText').textContent = 'Demo Mode';
        }
    } catch (error) {
        document.getElementById('dbStatusText').textContent = 'Demo Mode';
    }
}

// =====================================================
// LOGIN HANDLER
// =====================================================
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const role = document.getElementById('userRole').value;
    
    currentUser = username;
    currentRole = role;
    
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'flex';
    document.getElementById('currentUser').textContent = `👤 ${username}`;
    document.getElementById('userRoleDisplay').textContent = `${role}`;
    
    applyRoleBasedUI(role);
    loadDashboard();
    showToast(`Welcome, ${username}!`, 'success');
});

// =====================================================
// ROLE-BASED UI
// =====================================================
function applyRoleBasedUI(role) {
    // Reset all nav items
    document.querySelectorAll('.nav-item').forEach(item => item.style.display = 'flex');
    
    if (role === 'Engineer') {
        hideNavItem('nav-sqlDemo');
        hideNavItem('nav-reports');
    } else if (role === 'Supervisor') {
        hideNavItem('nav-sqlDemo');
    }
}

function hideNavItem(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
}

// =====================================================
// NAVIGATION
// =====================================================
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
        
        const page = this.dataset.page;
        const pageNames = {
            dashboard: 'Dashboard',
            projects: 'Projects',
            employees: 'Employees',
            materials: 'Material Inventory',
            attendance: 'Attendance & Payroll',
            reports: 'Reports',
            sqlDemo: 'SQL Concepts Demo'
        };
        document.getElementById('pageTitle').textContent = pageNames[page] || page;
        
        // Destroy charts on page switch
        destroyCharts();
        
        switch(page) {
            case 'dashboard': loadDashboard(); break;
            case 'projects': loadProjects(); break;
            case 'employees': loadEmployees(); break;
            case 'materials': loadMaterials(); break;
            case 'attendance': loadAttendance(); break;
            case 'reports': loadReports(); break;
            case 'sqlDemo': loadSQLDemo(); break;
        }
    });
});

// =====================================================
// LOGOUT
// =====================================================
document.getElementById('logoutBtn').addEventListener('click', () => {
    currentUser = null;
    currentRole = null;
    destroyCharts();
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginForm').reset();
    document.querySelectorAll('.nav-item').forEach(item => item.style.display = 'flex');
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    document.querySelector('[data-page="dashboard"]').classList.add('active');
});

// =====================================================
// MODAL FUNCTIONS
// =====================================================
function showModal(title, content) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    document.getElementById('modal').classList.add('show');
}

function closeModal() {
    document.getElementById('modal').classList.remove('show');
}

document.querySelector('.modal').addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        closeModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

// =====================================================
// TOAST NOTIFICATIONS
// =====================================================
function showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toastContainer');
    const icons = {
        success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${icons[type] || 'ℹ️'}</span>
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// =====================================================
// FORMAT FUNCTIONS
// =====================================================
function formatCurrency(amount) {
    if (!amount && amount !== 0) return '₹0';
    amount = Number(amount);
    if (amount >= 10000000) {
        return '₹' + (amount / 10000000).toFixed(2) + ' Cr';
    } else if (amount >= 100000) {
        return '₹' + (amount / 100000).toFixed(2) + ' L';
    }
    return '₹' + amount.toLocaleString('en-IN');
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatNumber(num) {
    return Number(num || 0).toLocaleString('en-IN');
}

// =====================================================
// API HELPER
// =====================================================
async function apiCall(endpoint, method = 'GET', data = null) {
    try {
        const options = {
            method,
            headers: { 'Content-Type': 'application/json' }
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Request failed');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        return { error: error.message };
    }
}

// =====================================================
// TABLE FILTER
// =====================================================
function filterTable(tbodyId, query) {
    const rows = document.querySelectorAll(`#${tbodyId} tr`);
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query.toLowerCase()) ? '' : 'none';
    });
}

// =====================================================
// STATUS HELPERS
// =====================================================
function getStatusClass(status) {
    const classes = {
        'Completed': 'success',
        'In-Progress': 'info',
        'Planning': 'warning',
        'On-Hold': 'danger'
    };
    return classes[status] || 'info';
}

function getProgress(status) {
    const progress = { 'Planning': 20, 'In-Progress': 60, 'Completed': 100, 'On-Hold': 40 };
    return progress[status] || 0;
}

// =====================================================
// CHART MANAGEMENT
// =====================================================
function createChart(canvasId, config) {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    chartInstances[canvasId] = new Chart(ctx, config);
    return chartInstances[canvasId];
}

function destroyChart(canvasId) {
    if (chartInstances[canvasId]) {
        chartInstances[canvasId].destroy();
        delete chartInstances[canvasId];
    }
}

function destroyCharts() {
    Object.keys(chartInstances).forEach(id => {
        if (chartInstances[id]) {
            chartInstances[id].destroy();
        }
    });
    chartInstances = {};
}

// =====================================================
// RENDER TABLE HELPER
// =====================================================
function renderResultTable(data) {
    if (!data || !Array.isArray(data) || data.length === 0) {
        return '<p class="text-muted" style="padding: 16px;">No results found.</p>';
    }
    
    const keys = Object.keys(data[0]);
    let html = '<div style="overflow-x: auto;"><table class="sql-result-table"><thead><tr>';
    keys.forEach(k => html += `<th>${k}</th>`);
    html += '</tr></thead><tbody>';
    
    data.forEach(row => {
        html += '<tr>';
        keys.forEach(k => {
            let val = row[k];
            if (val === null) val = '<span class="text-muted">NULL</span>';
            else if (typeof val === 'number') val = formatNumber(val);
            html += `<td>${val}</td>`;
        });
        html += '</tr>';
    });
    
    html += '</tbody></table></div>';
    html += `<p class="text-muted" style="margin-top:8px; font-size: 12px;">${data.length} row(s) returned</p>`;
    return html;
}