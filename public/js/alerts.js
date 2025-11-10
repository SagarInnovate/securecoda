// public/js/alerts.js

// Alert-specific JavaScript functions

// Load alerts via API
async function loadAlerts(filters = {}) {
    try {
        showLoading();
        
        const queryParams = new URLSearchParams(filters).toString();
        const url = `/api/alerts${queryParams ? '?' + queryParams : ''}`;
        
        const data = await apiRequest(url);
        
        if (data.success) {
            renderAlerts(data.data);
        } else {
            showToast('Failed to load alerts', 'error');
        }
    } catch (error) {
        showToast('Error loading alerts: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Render alerts to page
function renderAlerts(alerts) {
    const container = document.getElementById('alerts-container');
    if (!container) return;
    
    if (alerts.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12">
                <i class="fas fa-inbox text-gray-400 text-6xl mb-4"></i>
                <p class="text-gray-600 text-lg">No alerts found</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = alerts.map(alert => createAlertCard(alert)).join('');
}

// Create alert card HTML
function createAlertCard(alert) {
    const severityColors = {
        critical: 'border-red-500 bg-red-50',
        high: 'border-orange-500 bg-orange-50',
        medium: 'border-yellow-500 bg-yellow-50',
        low: 'border-blue-500 bg-blue-50'
    };
    
    return `
        <div class="border-l-4 ${severityColors[alert.severity]} bg-white rounded-lg shadow p-6 mb-4 hover:shadow-lg transition-all">
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-2">
                        <span class="px-3 py-1 rounded-full text-xs font-semibold bg-${alert.severity === 'critical' ? 'red' : alert.severity === 'high' ? 'orange' : alert.severity === 'medium' ? 'yellow' : 'blue'}-200">
                            ${alert.severity.toUpperCase()}
                        </span>
                        <span class="text-xs text-gray-500">${formatDate(alert.detected_at)}</span>
                    </div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-2">${alert.document_name || 'Untitled'}</h3>
                    <p class="text-sm text-gray-600 mb-3">${alert.description}</p>
                    <div class="flex items-center space-x-4 text-xs text-gray-500">
                        <span><i class="fas fa-tag mr-1"></i>${alert.alert_type.replace(/_/g, ' ')}</span>
                        <span><i class="fas fa-circle mr-1 text-${alert.status === 'open' ? 'yellow' : 'green'}-500"></i>${alert.status}</span>
                    </div>
                </div>
                <div class="ml-4 flex flex-col space-y-2">
                    <button onclick="viewAlertDetails(${alert.id})" class="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
                        <i class="fas fa-eye mr-1"></i> View
                    </button>
                    ${alert.status === 'open' ? `
                        <button onclick="remediateAlert(${alert.id})" class="px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700">
                            <i class="fas fa-tools mr-1"></i> Fix
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

// View alert details
function viewAlertDetails(alertId) {
    window.location.href = `/alerts/${alertId}`;
}

// Remediate alert
async function remediateAlert(alertId) {
    const actions = [
        { value: 'mark_resolved', label: 'Mark as Resolved' },
        { value: 'delete_document', label: 'Delete Document' },
        { value: 'delete_table', label: 'Delete Table' },
        { value: 'delete_page', label: 'Delete Page' },
        { value: 'update_permissions', label: 'Make Private' }
    ];
    
    const action = prompt('Select action:\n' + actions.map((a, i) => `${i+1}. ${a.label}`).join('\n'));
    if (!action) return;
    
    const selectedAction = actions[parseInt(action) - 1];
    if (!selectedAction) {
        showToast('Invalid action selected', 'error');
        return;
    }
    
    if (!confirm(`⚠️ Confirm: ${selectedAction.label}?`)) return;
    
    try {
        showLoading();
        
        const data = await apiRequest(`/api/remediate/${alertId}`, {
            method: 'POST',
            body: JSON.stringify({
                action: selectedAction.value,
                executed_by: 'user'
            })
        });
        
        if (data.success) {
            showToast('Remediation completed successfully!', 'success');
            setTimeout(() => location.reload(), 2000);
        }
    } catch (error) {
        showToast('Remediation failed: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Bulk actions
async function bulkResolveAlerts(alertIds) {
    if (!confirm(`Resolve ${alertIds.length} alerts?`)) return;
    
    try {
        showLoading();
        
        for (const id of alertIds) {
            await apiRequest(`/api/alerts/${id}/resolve`, {
                method: 'POST',
                body: JSON.stringify({ resolved_by: 'bulk_action' })
            });
        }
        
        showToast(`${alertIds.length} alerts resolved!`, 'success');
        setTimeout(() => location.reload(), 2000);
    } catch (error) {
        showToast('Bulk resolve failed: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}