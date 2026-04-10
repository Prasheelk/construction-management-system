// =====================================================
// Materials Module - Stock tracking with trigger demos
// Demonstrates: Triggers, Transactions, Aggregates
// =====================================================

async function loadMaterials() {
    document.getElementById('pageContent').innerHTML = `
        <div class="action-bar">
            <input type="text" class="search-box" placeholder="🔍 Search materials..." id="materialSearch">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button class="btn btn-warning" onclick="showLowStockReport()" data-tooltip="DBMS: Stored Procedure sp_low_stock_report()">⚠️ Low Stock</button>
                <button class="btn btn-success" onclick="showStockValueAnalysis()" data-tooltip="DBMS: SUM, AVG, COUNT aggregate functions">📊 Analysis</button>
                <button class="btn btn-primary" onclick="showAddMaterialModal()">+ Add Material</button>
            </div>
        </div>
        
        <div class="table-container">
            <div class="table-header">
                <h3>🧱 Material Inventory</h3>
                <span class="concept-badge">CHECK + DEFAULT Constraints</span>
            </div>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Material</th>
                        <th>Unit</th>
                        <th>Stock</th>
                        <th>Reorder Level</th>
                        <th>Unit Price</th>
                        <th>Stock Value</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="materialsTableBody">
                    <tr><td colspan="9" class="loading">Loading materials...</td></tr>
                </tbody>
            </table>
        </div>
        
        <div class="table-container" style="border-left: 4px solid var(--primary);">
            <div class="table-header">
                <h3>⚡ Record Material Usage</h3>
                <span class="concept-badge" data-tooltip="BEFORE INSERT: Prevents negative stock | AFTER INSERT: Auto-updates stock level">TRIGGER Demo</span>
            </div>
            <form id="materialUsageForm">
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 16px; align-items: end;">
                    <div class="form-group" style="margin-bottom: 0;">
                        <label>Project</label>
                        <select id="usageProject" required>
                            <option value="">Select Project</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label>Material</label>
                        <select id="usageMaterial" required>
                            <option value="">Select Material</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                        <label>Quantity</label>
                        <input type="number" id="usageQuantity" min="0.01" step="0.01" placeholder="Enter qty" required>
                    </div>
                    <button type="submit" class="btn btn-primary" style="height: 44px;">📦 Record</button>
                </div>
                <div style="margin-top: 12px; padding: 12px; background: var(--info-light); border-radius: var(--radius-sm);">
                    <p style="font-size: 12px; color: var(--info);">
                        💡 <strong>Trigger 1 (BEFORE INSERT):</strong> trg_prevent_negative_stock — Checks stock availability<br>
                        💡 <strong>Trigger 2 (AFTER INSERT):</strong> trg_update_stock_after_usage — Auto-reduces stock level
                    </p>
                </div>
            </form>
        </div>
    `;
    
    await fetchMaterials();
    await loadUsageDropdowns();
    
    document.getElementById('materialSearch').addEventListener('input', (e) => {
        filterTable('materialsTableBody', e.target.value);
    });
    
    document.getElementById('materialUsageForm').addEventListener('submit', handleMaterialUsage);
}

async function fetchMaterials() {
    const tbody = document.getElementById('materialsTableBody');
    
    try {
        const materials = await apiCall('/materials');
        
        if (materials && Array.isArray(materials) && materials.length > 0) {
            tbody.innerHTML = materials.map(m => {
                const isLow = parseFloat(m.current_stock) <= parseFloat(m.reorder_level);
                const isCritical = parseFloat(m.current_stock) <= parseFloat(m.reorder_level) * 0.5;
                const stockValue = m.current_stock * m.unit_price;
                
                let statusBadge = '<span class="badge badge-success">In Stock</span>';
                if (m.current_stock == 0) statusBadge = '<span class="badge badge-danger">Out of Stock</span>';
                else if (isCritical) statusBadge = '<span class="badge badge-danger">Critical</span>';
                else if (isLow) statusBadge = '<span class="badge badge-warning">Low Stock</span>';
                
                return `
                    <tr>
                        <td><strong>#${m.material_id}</strong></td>
                        <td><strong>${m.name}</strong></td>
                        <td>${m.unit}</td>
                        <td>${formatNumber(m.current_stock)}</td>
                        <td>${formatNumber(m.reorder_level)}</td>
                        <td>${formatCurrency(m.unit_price)}</td>
                        <td>${formatCurrency(stockValue)}</td>
                        <td>${statusBadge}</td>
                        <td>
                            <button class="btn btn-secondary btn-sm" onclick="showEditMaterialModal(${m.material_id}, '${encodeURIComponent(JSON.stringify(m))}')">✏️</button>
                        </td>
                    </tr>
                `;
            }).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No materials found</td></tr>';
        }
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-muted">Error loading materials</td></tr>';
    }
}

async function loadUsageDropdowns() {
    try {
        const projects = await apiCall('/projects');
        const projectSelect = document.getElementById('usageProject');
        if (projectSelect) {
            projectSelect.innerHTML = '<option value="">Select Project</option>' + 
                projects.filter(p => p.status !== 'Completed').map(p => 
                    `<option value="${p.project_id}">${p.project_name}</option>`
                ).join('');
        }
        
        const materials = await apiCall('/materials');
        const materialSelect = document.getElementById('usageMaterial');
        if (materialSelect) {
            materialSelect.innerHTML = '<option value="">Select Material</option>' + 
                materials.map(m => 
                    `<option value="${m.material_id}">${m.name} (Stock: ${m.current_stock} ${m.unit})</option>`
                ).join('');
        }
    } catch (err) {
        console.error('Error loading dropdowns:', err);
    }
}

async function handleMaterialUsage(e) {
    e.preventDefault();
    
    const data = {
        project_id: document.getElementById('usageProject').value,
        material_id: document.getElementById('usageMaterial').value,
        quantity_used: parseFloat(document.getElementById('usageQuantity').value)
    };
    
    const result = await apiCall('/materials/usage', 'POST', data);
    
    if (result.error) {
        showToast('❌ ' + result.error, 'error');
    } else {
        let msg = '✅ Material usage recorded!';
        if (result.triggerFired) {
            msg += `\n📌 Stock: ${result.stockBefore} → ${result.stockAfter} (−${result.quantityUsed})`;
        }
        showToast(msg, 'success');
        
        // Show trigger effect in a modal
        if (result.triggerFired) {
            showModal('⚡ Trigger Effect', `
                <div class="transaction-steps">
                    <div class="tx-step ok">
                        <div class="tx-step-number">1</div>
                        <div><strong>BEFORE INSERT</strong> — trg_prevent_negative_stock checked availability ✓</div>
                    </div>
                    <div class="tx-step ok">
                        <div class="tx-step-number">2</div>
                        <div><strong>INSERT</strong> — Material_Usage record created</div>
                    </div>
                    <div class="tx-step committed">
                        <div class="tx-step-number">3</div>
                        <div><strong>AFTER INSERT</strong> — trg_update_stock_after_usage fired</div>
                    </div>
                    <div class="tx-step verified">
                        <div class="tx-step-number">4</div>
                        <div><strong>Result:</strong> Stock ${result.stockBefore} → ${result.stockAfter} (reduced by ${result.quantityUsed})</div>
                    </div>
                </div>
            `);
        }
        
        document.getElementById('materialUsageForm').reset();
        fetchMaterials();
        loadUsageDropdowns();
    }
}

function showAddMaterialModal() {
    const formHTML = `
        <form id="addMaterialForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Material Name *</label>
                    <input type="text" name="name" placeholder="e.g., Portland Cement" required>
                </div>
                <div class="form-group">
                    <label>Unit *</label>
                    <select name="unit" required>
                        <option value="">Select Unit</option>
                        <option value="Bags">Bags</option>
                        <option value="Tons">Tons</option>
                        <option value="Cubic Meter">Cubic Meter</option>
                        <option value="Pieces">Pieces</option>
                        <option value="Liters">Liters</option>
                        <option value="Square Meter">Square Meter</option>
                        <option value="Cubic Feet">Cubic Feet</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Initial Stock *</label>
                    <input type="number" name="current_stock" min="0" step="0.01" placeholder="e.g., 100" required>
                </div>
                <div class="form-group">
                    <label>Reorder Level *</label>
                    <input type="number" name="reorder_level" min="0" step="0.01" placeholder="e.g., 20" required>
                </div>
            </div>
            <div class="form-group">
                <label>Unit Price (₹) *</label>
                <input type="number" name="unit_price" min="0.01" step="0.01" placeholder="e.g., 380" required>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">💾 Add Material</button>
            </div>
        </form>
    `;
    
    showModal('Add New Material', formHTML);
    
    document.getElementById('addMaterialForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        const result = await apiCall('/materials', 'POST', data);
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Material added!', 'success');
            closeModal();
            fetchMaterials();
        }
    });
}

function showEditMaterialModal(id, encodedData) {
    const m = JSON.parse(decodeURIComponent(encodedData));
    
    const formHTML = `
        <form id="editMaterialForm">
            <div class="form-row">
                <div class="form-group">
                    <label>Material Name *</label>
                    <input type="text" name="name" value="${m.name}" required>
                </div>
                <div class="form-group">
                    <label>Unit *</label>
                    <select name="unit" required>
                        ${['Bags','Tons','Cubic Meter','Pieces','Liters','Square Meter','Cubic Feet'].map(u =>
                            `<option value="${u}" ${m.unit === u ? 'selected' : ''}>${u}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Current Stock</label>
                    <input type="number" name="current_stock" value="${m.current_stock}" min="0" step="0.01" required>
                </div>
                <div class="form-group">
                    <label>Reorder Level</label>
                    <input type="number" name="reorder_level" value="${m.reorder_level}" min="0" step="0.01" required>
                </div>
            </div>
            <div class="form-group">
                <label>Unit Price (₹)</label>
                <input type="number" name="unit_price" value="${m.unit_price}" min="0.01" step="0.01" required>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                <button type="submit" class="btn btn-primary">💾 Update</button>
            </div>
        </form>
    `;
    
    showModal(`Edit Material #${id}`, formHTML);
    
    document.getElementById('editMaterialForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const formData = new FormData(ev.target);
        const data = Object.fromEntries(formData.entries());
        
        const result = await apiCall(`/materials/${id}`, 'PUT', data);
        if (result.error) {
            showToast('Error: ' + result.error, 'error');
        } else {
            showToast('Material updated!', 'success');
            closeModal();
            fetchMaterials();
        }
    });
}

async function showLowStockReport() {
    const content = `
        <div class="concept-card">
            <div class="concept-title">⚠️ Low Stock Report <span class="concept-badge">Stored Procedure</span></div>
            <div class="concept-desc">
                <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px;">CALL sp_low_stock_report()</code> — With CASE, LEFT JOIN, ORDER BY
            </div>
            <div id="lowStockContent"><div class="loading">Loading report...</div></div>
        </div>
    `;
    
    showModal('Low Stock Alert Report', content);
    
    try {
        const data = await apiCall('/materials/low-stock');
        const div = document.getElementById('lowStockContent');
        
        if (data && Array.isArray(data) && data.length > 0) {
            div.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr><th>Material</th><th>Stock</th><th>Reorder</th><th>Shortage</th><th>Alert</th><th>Supplier</th></tr>
                    </thead>
                    <tbody>
                        ${data.map(d => `
                            <tr>
                                <td><strong>${d.material_name}</strong></td>
                                <td>${d.current_stock} ${d.unit}</td>
                                <td>${d.reorder_level}</td>
                                <td class="text-danger">${d.shortage_quantity}</td>
                                <td><span class="badge badge-${d.alert_level === 'CRITICAL' || d.alert_level === 'OUT OF STOCK' ? 'danger' : 'warning'}">${d.alert_level}</span></td>
                                <td>${d.preferred_supplier || 'N/A'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } else {
            div.innerHTML = '<p class="text-center text-muted" style="padding: 20px;">✅ All materials are above reorder level!</p>';
        }
    } catch (err) {
        document.getElementById('lowStockContent').innerHTML = '<p class="text-muted">Error loading report</p>';
    }
}

function showStockValueAnalysis() {
    const content = `
        <div class="concept-card">
            <div class="concept-title">📊 Stock Analysis <span class="concept-badge">Aggregate Functions</span></div>
            <div id="stockAnalysisContent"><div class="loading">Loading...</div></div>
        </div>
        <div class="concept-card">
            <div class="concept-title">📈 Material Consumption <span class="concept-badge">GROUP BY + JOIN</span></div>
            <div id="consumptionContent"><div class="loading">Loading...</div></div>
        </div>
    `;
    
    showModal('Material Analysis', content);
    loadStockAnalysis();
}

async function loadStockAnalysis() {
    try {
        const data = await apiCall('/materials/analysis');
        
        document.getElementById('stockAnalysisContent').innerHTML = `
            <table class="data-table">
                <tbody>
                    <tr><td>Total Stock Value</td><td><strong>${formatCurrency(data.totalStockValue)}</strong></td></tr>
                    <tr><td>Total Materials</td><td>${data.totalMaterials}</td></tr>
                    <tr><td>Low Stock Items</td><td><span class="badge badge-danger">${data.lowStockCount}</span></td></tr>
                    <tr><td>Average Unit Price</td><td>${formatCurrency(data.avgUnitPrice)}</td></tr>
                </tbody>
            </table>
        `;
        
        if (data.consumption && data.consumption.length > 0) {
            document.getElementById('consumptionContent').innerHTML = `
                <table class="data-table">
                    <thead><tr><th>Material</th><th>Total Used</th><th>Cost</th><th>Projects</th></tr></thead>
                    <tbody>
                        ${data.consumption.map(c => `
                            <tr>
                                <td><strong>${c.material_name}</strong></td>
                                <td>${formatNumber(c.total_quantity)} ${c.unit}</td>
                                <td>${formatCurrency(c.total_cost)}</td>
                                <td>${c.project_count}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } else {
            document.getElementById('consumptionContent').innerHTML = '<p class="text-muted text-center">No consumption data</p>';
        }
    } catch (err) {
        console.error('Stock analysis error:', err);
    }
}