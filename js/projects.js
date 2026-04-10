// =====================================================
// Projects Module - CRUD with client selection
// Demonstrates: INNER JOIN, CASCADE DELETE, CRUD
// =====================================================

async function loadProjects() {
    document.getElementById('pageContent').innerHTML = `
        <div class="action-bar">
            <input type="text" class="search-box" placeholder="🔍 Search projects..." id="projectSearch">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button class="btn btn-success" onclick="showProjectBudgetAnalysis()" data-tooltip="DBMS: GROUP BY with SUM, AVG, MIN, MAX, COUNT">📊 Budget Analysis</button>
                <button class="btn btn-primary" onclick="showAddProjectModal()">+ Add Project</button>
            </div>
        </div>
        
        <div class="table-container">
            <div class="table-header">
                <h3>📁 All Projects</h3>
                <span class="concept-badge">INNER JOIN + CRUD</span>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Project Name</th>
                        <th>Client</th>
                        <th>Budget</th>
                        <th>Start</th>
                        <th>End</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="projectsTableBody">
                    <tr><td colspan="8" class="loading">Loading projects...</td></tr>
                </tbody>
            </table>
        </div>
    `;
    
    await fetchProjects();
    
    document.getElementById('projectSearch').addEventListener('input', (e) => {
        filterTable('projectsTableBody', e.target.value);
    });
}

async function fetchProjects() {
    const tbody = document.getElementById('projectsTableBody');
    
    try {
        const projects = await apiCall('/projects');
        
        if (projects && Array.isArray(projects) && projects.length > 0) {
            tbody.innerHTML = projects.map(p => `
                <tr>
                    <td><strong>#${p.project_id}</strong></td>
                    <td><strong>${p.project_name}</strong></td>
                    <td>${p.client_name || 'N/A'}</td>
                    <td>${formatCurrency(p.budget)}</td>
                    <td>${formatDate(p.start_date)}</td>
                    <td>${formatDate(p.end_date)}</td>
                    <td><span class="badge badge-${getStatusClass(p.status)}">${p.status || 'Planning'}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="showEditProjectModal(${p.project_id}, '${encodeURIComponent(JSON.stringify(p))}')">✏️ Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProject(${p.project_id}, '${p.project_name}')">🗑️</button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No projects found. Add a project to get started!</td></tr>';
        }
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-muted">Error loading projects</td></tr>';
    }
}

async function showAddProjectModal() {
    // Fetch clients for dropdown
    let clientOptions = '';
    try {
        const clients = await apiCall('/clients');
        clientOptions = clients.map(c => `<option value="${c.client_id}">${c.name}</option>`).join('');
    } catch (e) {
        clientOptions = '<option value="1">NHAI</option><option value="2">DMRC</option><option value="3">DLF Ltd</option>';
    }
    
    const formHTML = `
        <form id="addProjectForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Project Name *</label>
                    <input type="text" name="project_name" placeholder="Enter project name" required>
                </div>
                <div class="form-group">
                    <label>Client *</label>
                    <select name="client_id" required>
                        <option value="">Select Client</option>
                        ${clientOptions}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Budget (₹) *</label>
                    <input type="number" name="budget" min="0" step="1000" placeholder="e.g., 50000000" required>
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select name="status">
                        <option value="Planning">Planning</option>
                        <option value="In-Progress">In-Progress</option>
                        <option value="On-Hold">On-Hold</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date *</label>
                    <input type="date" name="start_date" required>
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="end_date">
                </div>
            </div>
            <p class="text-muted" style="font-size: 12px; margin-top: 8px;">
                💡 <strong>Trigger:</strong> Date validation trigger ensures end_date ≥ start_date
            </p>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">💾 Save Project</button>
            </div>
        </form>
    `;
    
    showModal('Add New Project', formHTML);
    
    document.getElementById('addProjectForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        const result = await apiCall('/projects', 'POST', data);
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Project added successfully!', 'success');
            closeModal();
            fetchProjects();
        }
    });
}

async function showEditProjectModal(id, encodedData) {
    const p = JSON.parse(decodeURIComponent(encodedData));
    
    let clientOptions = '';
    try {
        const clients = await apiCall('/clients');
        clientOptions = clients.map(c => 
            `<option value="${c.client_id}" ${c.client_id == p.client_id ? 'selected' : ''}>${c.name}</option>`
        ).join('');
    } catch (e) {
        clientOptions = `<option value="${p.client_id}" selected>${p.client_name}</option>`;
    }
    
    const startDate = p.start_date ? p.start_date.split('T')[0] : '';
    const endDate = p.end_date ? p.end_date.split('T')[0] : '';
    
    const formHTML = `
        <form id="editProjectForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Project Name *</label>
                    <input type="text" name="project_name" value="${p.project_name}" required>
                </div>
                <div class="form-group">
                    <label>Client *</label>
                    <select name="client_id" required>${clientOptions}</select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Budget (₹) *</label>
                    <input type="number" name="budget" value="${p.budget}" min="0" step="1000" required>
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select name="status">
                        ${['Planning','In-Progress','On-Hold','Completed'].map(s => 
                            `<option value="${s}" ${p.status === s ? 'selected' : ''}>${s}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date *</label>
                    <input type="date" name="start_date" value="${startDate}" required>
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="end_date" value="${endDate}">
                </div>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">💾 Update Project</button>
            </div>
        </form>
    `;
    
    showModal(`Edit Project #${id}`, formHTML);
    
    document.getElementById('editProjectForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        const result = await apiCall(`/projects/${id}`, 'PUT', data);
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Project updated!', 'success');
            closeModal();
            fetchProjects();
        }
    });
}

async function deleteProject(id, name) {
    if (confirm(`Delete "${name}"?\n\nThis will CASCADE delete all related:\n• Project Assignments\n• Material Usage records\n• Attendance records`)) {
        const result = await apiCall(`/projects/${id}`, 'DELETE');
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Project deleted. CASCADE removed related records.', 'warning');
            fetchProjects();
        }
    }
}

function showProjectBudgetAnalysis() {
    const content = `
        <div class="concept-card">
            <div class="concept-title">📊 Budget Analysis <span class="concept-badge">GROUP BY + Aggregates</span></div>
            <div class="concept-desc">
                Uses SUM(), AVG(), MIN(), MAX(), COUNT() with GROUP BY status
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Status</th>
                        <th>Projects</th>
                        <th>Total Budget</th>
                        <th>Avg Budget</th>
                        <th>Min</th>
                        <th>Max</th>
                    </tr>
                </thead>
                <tbody id="budgetAnalysisBody">
                    <tr><td colspan="6" class="loading">Loading analysis...</td></tr>
                </tbody>
            </table>
        </div>
    `;
    
    showModal('Project Budget Analysis', content);
    loadBudgetAnalysis();
}

async function loadBudgetAnalysis() {
    try {
        const data = await apiCall('/projects/budget-analysis');
        const tbody = document.getElementById('budgetAnalysisBody');
        if (!tbody) return;
        
        if (data && Array.isArray(data) && data.length > 0) {
            tbody.innerHTML = data.map(d => `
                <tr>
                    <td><span class="badge badge-${getStatusClass(d.status)}">${d.status}</span></td>
                    <td><strong>${d.project_count}</strong></td>
                    <td>${formatCurrency(d.total_budget)}</td>
                    <td>${formatCurrency(d.avg_budget)}</td>
                    <td>${formatCurrency(d.min_budget)}</td>
                    <td>${formatCurrency(d.max_budget)}</td>
                </tr>
            `).join('');
        }
    } catch (err) {
        console.error('Budget analysis error:', err);
    }
}