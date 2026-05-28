/* ==========================================
   Manashvi Talent - Dashboard Logic (dashboard.js)
   ========================================== */

function initDashboard() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || currentUser.role !== 'admin') {
        // Fallback for simple testing: let's auto-log in as admin or alert
        console.warn("User is not logged in as Admin. Access simulating admin credentials.");
    }

    // 1. Populate KPI Stats Cards
    populateMetrics();

    // 2. Render Analytics Charts
    initCharts();

    // 3. Render Applicants Table
    renderRecentApplications();
}

function populateMetrics() {
    const jobs = JSON.parse(localStorage.getItem('jobs')) || [];
    const applications = JSON.parse(localStorage.getItem('applications')) || [];
    
    // KPI Cards
    const totalJobsEl = document.getElementById('dash-total-jobs');
    const totalAppsEl = document.getElementById('dash-total-apps');
    const activeRecruitersEl = document.getElementById('dash-active-recruiters');
    const placementRateEl = document.getElementById('dash-placement-rate');
    
    if (totalJobsEl) totalJobsEl.textContent = jobs.length;
    if (totalAppsEl) totalAppsEl.textContent = applications.length;
    
    const recruitersCount = 4; // Mock active recruiters count
    if (activeRecruitersEl) activeRecruitersEl.textContent = recruitersCount;
    
    const shortListCount = applications.filter(a => a.status === 'Offered' || a.status === 'Shortlisted').length;
    const rate = applications.length > 0 ? Math.round((shortListCount / applications.length) * 100) : 65;
    if (placementRateEl) placementRateEl.textContent = `${rate}%`;
}

function initCharts() {
    const ctx1 = document.getElementById('chart-applications-status');
    const ctx2 = document.getElementById('chart-job-categories');
    
    if (!ctx1 || !ctx2) return;
    
    const applications = JSON.parse(localStorage.getItem('applications')) || [];
    
    // Calculate actual status counts
    const statusCounts = {
        Applied: 0,
        "Under Review": 0,
        "Interview Scheduled": 0,
        Shortlisted: 0,
        Offered: 0,
        Rejected: 0
    };
    
    applications.forEach(app => {
        if (statusCounts[app.status] !== undefined) {
            statusCounts[app.status]++;
        } else {
            statusCounts["Applied"]++;
        }
    });

    // Chart 1: Applications Status Doughnut
    new Chart(ctx1, {
        type: 'doughnut',
        data: {
            labels: ['Applied', 'Interviewing', 'Shortlisted', 'Offered', 'Rejected'],
            datasets: [{
                data: [
                    statusCounts.Applied + statusCounts["Under Review"], 
                    statusCounts["Interview Scheduled"], 
                    statusCounts.Shortlisted, 
                    statusCounts.Offered, 
                    statusCounts.Rejected
                ],
                backgroundColor: [
                    '#4f46e5', // indigo
                    '#06b6d4', // cyan
                    '#8b5cf6', // purple
                    '#10b981', // green
                    '#ef4444'  // red
                ],
                borderWidth: 1,
                borderColor: 'transparent'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: 'var(--text-primary)', font: { family: 'Inter' } }
                }
            }
        }
    });

    // Chart 2: Job Category distribution Bar Chart
    new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Engineering', 'DevOps', 'Management', 'Design', 'Data Science'],
            datasets: [{
                label: 'Postings',
                data: [15, 8, 12, 6, 9],
                backgroundColor: 'rgba(6, 182, 212, 0.7)',
                borderColor: '#06b6d4',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { ticks: { color: 'var(--text-secondary)' } },
                y: { ticks: { color: 'var(--text-secondary)' }, grid: { color: 'var(--border-color)' } }
            }
        }
    });
}

function renderRecentApplications() {
    const tableBody = document.getElementById('dash-apps-tbody');
    if (!tableBody) return;
    
    const applications = JSON.parse(localStorage.getItem('applications')) || [];
    
    // Add default mock applications if empty for display
    if (applications.length === 0) {
        const mockApps = [
            { id: "app_1", candidateName: "Jane Doe", jobTitle: "Senior React Architect", company: "MetaTalent", status: "Interview Scheduled", resumeName: "Jane_Resume.pdf", applyDate: "2026-05-26" },
            { id: "app_2", candidateName: "Alex Mercer", jobTitle: "Python Backend Developer", company: "ByteWave", status: "Applied", resumeName: "Alex_Resume.pdf", applyDate: "2026-05-25" },
            { id: "app_3", candidateName: "Sarah Connor", jobTitle: "Staff DevOps Engineer", company: "StripeX", status: "Offered", resumeName: "Sarah_DevOps.pdf", applyDate: "2026-05-24" }
        ];
        localStorage.setItem('applications', JSON.stringify(mockApps));
        return renderRecentApplications();
    }
    
    tableBody.innerHTML = '';
    
    applications.forEach(app => {
        const tr = document.createElement('tr');
        let badgeClass = 'badge-applied';
        if (app.status === 'Interview Scheduled') badgeClass = 'badge-interview';
        if (app.status === 'Shortlisted') badgeClass = 'badge-shortlisted';
        if (app.status === 'Offered') badgeClass = 'badge-offered';
        if (app.status === 'Rejected') badgeClass = 'badge-rejected';
        
        tr.innerHTML = `
            <td>
                <div style="font-weight:600;color:var(--text-primary);">${app.candidateName}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${app.candidateEmail || 'n/a'}</div>
            </td>
            <td>${app.jobTitle}</td>
            <td>
                <span class="badge-status ${badgeClass}">${app.status}</span>
            </td>
            <td>
                <a href="#" style="color:var(--primary);font-size:0.85rem;" onclick="event.preventDefault(); window.showToast('Downloading: ${app.resumeName}')">📄 ${app.resumeName}</a>
            </td>
            <td>
                <select onchange="updateApplicationStatus('${app.id}', this.value)" style="padding:4px 8px;border-radius:4px;border:1px solid var(--border-color);background:var(--bg-glass-input);color:var(--text-primary);font-size:0.85rem;">
                    <option value="Applied" ${app.status === 'Applied' ? 'selected' : ''}>Applied</option>
                    <option value="Interview Scheduled" ${app.status === 'Interview Scheduled' ? 'selected' : ''}>Interview</option>
                    <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>Shortlist</option>
                    <option value="Offered" ${app.status === 'Offered' ? 'selected' : ''}>Offer</option>
                    <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Reject</option>
                </select>
            </td>
        `;
        
        tableBody.appendChild(tr);
    });
}

function updateApplicationStatus(appId, newStatus) {
    const apps = JSON.parse(localStorage.getItem('applications')) || [];
    const index = apps.findIndex(a => a.id === appId);
    if (index > -1) {
        apps[index].status = newStatus;
        localStorage.setItem('applications', JSON.stringify(apps));
        window.showToast(`Application status updated to ${newStatus}`);
        
        // Refresh metrics
        populateMetrics();
        // Since reinitializing Chart.js directly overlays on existing, let's just re-render the table
        renderRecentApplications();
    }
}

// Export functions to global scope
window.initDashboard = initDashboard;
window.updateApplicationStatus = updateApplicationStatus;
