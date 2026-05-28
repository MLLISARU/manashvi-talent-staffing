/* ==========================================
   Manashvi Talent - Jobs Database & Logic (jobs.js)
   ========================================== */

// Initial Dummy Data
const DEFAULT_JOBS = [
    {
        id: "job_1",
        title: "Senior React Architect",
        company: "MetaTalent Technology",
        location: "Delhi",
        experience: "Senior",
        skills: ["React", "JavaScript", "TypeScript"],
        type: "Full-time",
        salary: "$120,000 - $140,000",
        description: "Join us in crafting next-generation web architectures. Responsibilities include building reusable UI components, optimizing performance, and mentoring junior engineers.",
        date: "2026-05-25"
    },
    {
        id: "job_2",
        title: "Python Backend Developer",
        company: "ByteWave Solutions",
        location: "Remote",
        experience: "Mid",
        skills: ["Python", "Django", "PostgreSQL"],
        type: "Full-time",
        salary: "$95,000 - $110,000",
        description: "Design and scale high-performance APIs and backend systems. Work with data scraping pipelines, caching databases, and containerized deployments.",
        date: "2026-05-24"
    },
    {
        id: "job_3",
        title: "Staff DevOps Engineer",
        company: "StripeX Systems",
        location: "Bangalore",
        experience: "Senior",
        skills: ["AWS", "Docker", "Kubernetes"],
        type: "Contract",
        salary: "$140,000 - $160,000",
        description: "Own our infrastructure orchestration, CI/CD pathways, and cloud deployments. Ensure zero-downtime migrations and configure robust network firewalls.",
        date: "2026-05-23"
    },
    {
        id: "job_4",
        title: "Senior Product Manager",
        company: "FigmaDesign Lab",
        location: "Hyderabad",
        experience: "Senior",
        skills: ["Management", "Agile", "UX Design"],
        type: "Full-time",
        salary: "$130,000 - $150,000",
        description: "Lead product engineering circles to ship delightful collaborative canvas tools. Build roadmaps, conduct research, and define OKRs.",
        date: "2026-05-22"
    },
    {
        id: "job_5",
        title: "UI/UX Designer",
        company: "Manashvi Talent Solutions",
        location: "Remote",
        experience: "Entry",
        skills: ["Figma", "CSS", "UI Design"],
        type: "Part-time",
        salary: "$50,000 - $70,000",
        description: "Design pixel-perfect interfaces, mockups, and wireframes. Collaborate directly with engineers to ship premium styling features.",
        date: "2026-05-21"
    },
    {
        id: "job_6",
        title: "QA Automation Engineer",
        company: "Spotify Sync",
        location: "Bangalore",
        experience: "Mid",
        skills: ["Selenium", "JavaScript", "Python"],
        type: "Full-time",
        salary: "$85,000 - $100,000",
        description: "Author regression testing scripts, optimize test coverage metrics, and maintain continuous delivery feedback cycles.",
        date: "2026-05-20"
    },
    {
        id: "job_7",
        title: "Machine Learning Scientist",
        company: "OpenBrain Inc",
        location: "Remote",
        experience: "Senior",
        skills: ["Python", "PyTorch", "TensorFlow"],
        type: "Full-time",
        salary: "$170,000 - $200,000",
        description: "Train large-scale reasoning models, structure neural tokenizers, and design scalable semantic parsing architectures.",
        date: "2026-05-18"
    },
    {
        id: "job_8",
        title: "Cybersecurity Analyst",
        company: "SecureNet Labs",
        location: "Pune",
        experience: "Mid",
        skills: ["Security", "Linux", "Python"],
        type: "Full-time",
        salary: "$90,000 - $105,000",
        description: "Audit organization cloud environments, perform active penetration testing, and configure firewalls to protect system integrity.",
        date: "2026-05-15"
    }
];

// Page settings
let currentPage = 1;
const jobsPerPage = 6;
let filteredJobsList = [];

// Initialize Job Data
function initJobsDatabase() {
    if (!localStorage.getItem('jobs')) {
        localStorage.setItem('jobs', JSON.stringify(DEFAULT_JOBS));
    }
    if (!localStorage.getItem('applications')) {
        localStorage.setItem('applications', JSON.stringify([]));
    }
    if (!localStorage.getItem('savedJobs')) {
        localStorage.setItem('savedJobs', JSON.stringify([]));
    }
}

// Retrieve from local storage
function getJobs() {
    return JSON.parse(localStorage.getItem('jobs')) || [];
}

// Post a new job (called by employers)
function addJob(jobData) {
    const jobs = getJobs();
    const newJob = {
        id: `job_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        ...jobData
    };
    jobs.unshift(newJob); // Put newest job first
    localStorage.setItem('jobs', JSON.stringify(jobs));
    return newJob;
}

// Apply to a job
function submitApplication(jobId, candidateData) {
    const apps = JSON.parse(localStorage.getItem('applications')) || [];
    
    // Check if already applied
    const alreadyApplied = apps.some(app => app.jobId === jobId && app.candidateEmail === candidateData.email);
    if (alreadyApplied) {
        return { success: false, message: "You have already applied to this position." };
    }
    
    const newApp = {
        id: `app_${Date.now()}`,
        jobId,
        applyDate: new Date().toISOString().split('T')[0],
        status: "Applied", // Applied, Under Review, Interview Scheduled, Shortlisted, Offered, Rejected
        ...candidateData
    };
    
    apps.unshift(newApp);
    localStorage.setItem('applications', JSON.stringify(apps));
    return { success: true, message: "Application submitted successfully!" };
}

// Toggle Save Job
function toggleSaveJob(jobId) {
    const saved = JSON.parse(localStorage.getItem('savedJobs')) || [];
    const index = saved.indexOf(jobId);
    let isSaved = false;
    
    if (index > -1) {
        saved.splice(index, 1);
    } else {
        saved.push(jobId);
        isSaved = true;
    }
    
    localStorage.setItem('savedJobs', JSON.stringify(saved));
    return isSaved;
}

// Render Job Cards to DOM
function renderJobsList(jobsToRender) {
    const container = document.getElementById('jobs-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (jobsToRender.length === 0) {
        container.innerHTML = `
            <div class="glass-card" style="text-align:center;padding:50px;">
                <h3>No jobs found matching your criteria</h3>
                <p style="color:var(--text-secondary);margin-top:10px;">Try clearing filters or search term.</p>
            </div>
        `;
        document.getElementById('pagination-container').innerHTML = '';
        return;
    }
    
    // Paginate
    const startIndex = (currentPage - 1) * jobsPerPage;
    const endIndex = startIndex + jobsPerPage;
    const paginatedJobs = jobsToRender.slice(startIndex, endIndex);
    
    const savedJobs = JSON.parse(localStorage.getItem('savedJobs')) || [];
    
    paginatedJobs.forEach(job => {
        const isSaved = savedJobs.includes(job.id);
        const card = document.createElement('div');
        card.className = 'glass-card job-card';
        
        card.innerHTML = `
            <div class="job-meta-main">
                <span class="job-company">${job.company}</span>
                <h3 class="job-title">${job.title}</h3>
                <div style="display:flex;gap:15px;font-size:0.85rem;color:var(--text-secondary);margin:5px 0;">
                    <span>📍 ${job.location}</span>
                    <span>💼 ${job.type}</span>
                    <span>📈 ${job.experience}</span>
                </div>
                <div class="job-tags">
                    ${job.skills.map(skill => `<span class="job-tag">${skill}</span>`).join('')}
                </div>
            </div>
            <div class="job-details-right">
                <span class="job-salary">${job.salary}</span>
                <div style="display:flex;gap:10px;">
                    <button class="btn btn-secondary btn-icon save-job-btn" data-id="${job.id}">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="${isSaved ? 'var(--primary)' : 'none'}" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" style="${isSaved ? 'color:var(--primary);' : ''}">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                    </button>
                    <button class="btn btn-primary view-details-btn" data-id="${job.id}">Apply Now</button>
                </div>
            </div>
        `;
        
        container.appendChild(card);
    });
    
    // Setup Action Listeners
    setupCardListeners();
    renderPagination(jobsToRender.length);
}

function setupCardListeners() {
    // Save Job action
    document.querySelectorAll('.save-job-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const jobId = btn.getAttribute('data-id');
            const isSaved = toggleSaveJob(jobId);
            const svg = btn.querySelector('svg');
            
            if (isSaved) {
                svg.setAttribute('fill', 'var(--primary)');
                svg.style.color = 'var(--primary)';
                window.showToast('Job saved to your bookmarks.');
            } else {
                svg.setAttribute('fill', 'none');
                svg.style.color = '';
                window.showToast('Job removed from bookmarks.');
            }
        });
    });
    
    // View details (Apply modal) action
    document.querySelectorAll('.view-details-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const jobId = btn.getAttribute('data-id');
            openJobDetailsModal(jobId);
        });
    });
}

function renderPagination(totalCount) {
    const container = document.getElementById('pagination-container');
    if (!container) return;
    
    container.innerHTML = '';
    const totalPages = Math.ceil(totalCount / jobsPerPage);
    
    if (totalPages <= 1) return;
    
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
        btn.textContent = i;
        btn.addEventListener('click', () => {
            currentPage = i;
            renderJobsList(filteredJobsList);
            window.scrollTo({ top: 300, behavior: 'smooth' });
        });
        container.appendChild(btn);
    }
}

// Modal handling for application
function openJobDetailsModal(jobId) {
    const jobs = getJobs();
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;
    
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    
    // Build Modal content
    const modalContent = overlay.querySelector('.modal-content');
    modalContent.innerHTML = `
        <button class="modal-close" id="modal-close">&times;</button>
        <span class="job-company" style="font-size:0.9rem;font-weight:700;color:var(--secondary);">${job.company}</span>
        <h2 class="modal-title" style="margin-bottom:10px;font-family:var(--font-heading);">${job.title}</h2>
        <div style="display:flex;gap:15px;font-size:0.85rem;color:var(--text-secondary);margin-bottom:20px;">
            <span>📍 ${job.location}</span>
            <span>💼 ${job.type}</span>
            <span>💰 ${job.salary}</span>
        </div>
        
        <h4 style="margin-bottom:8px;font-weight:600;">Job Description</h4>
        <p style="font-size:0.95rem;color:var(--text-secondary);margin-bottom:25px;">${job.description}</p>
        
        <h4 style="margin-bottom:15px;font-weight:600;">Quick Apply Form</h4>
        <form id="apply-job-form">
            <input type="hidden" name="jobId" value="${job.id}">
            <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" name="name" class="form-control" placeholder="John Doe" required>
            </div>
            <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" name="email" class="form-control" placeholder="john@example.com" required>
            </div>
            <div class="form-group">
                <label class="form-label">Upload Resume (Simulated)</label>
                <input type="file" name="resume" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;margin-top:10px;">Submit Application</button>
        </form>
    `;
    
    overlay.classList.add('active');
    
    // Listeners inside modal
    document.getElementById('modal-close').addEventListener('click', () => {
        overlay.classList.remove('active');
    });
    
    const applyForm = document.getElementById('apply-job-form');
    applyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fd = new FormData(applyForm);
        const resumeFile = applyForm.querySelector('input[type="file"]').files[0];
        
        const candidateData = {
            candidateName: fd.get('name'),
            candidateEmail: fd.get('email'),
            resumeName: resumeFile ? resumeFile.name : 'resume_doc.pdf',
            jobTitle: job.title,
            company: job.company
        };
        
        const result = submitApplication(jobId, candidateData);
        if (result.success) {
            window.showToast(result.message);
            overlay.classList.remove('active');
        } else {
            window.showToast(result.message);
        }
    });
}

// Live Filter processing
function applyJobFilters() {
    const jobs = getJobs();
    const searchVal = (document.getElementById('search-input')?.value || '').toLowerCase();
    
    // Gather selected checkboxes
    const locations = Array.from(document.querySelectorAll('.filter-location:checked')).map(cb => cb.value);
    const experiences = Array.from(document.querySelectorAll('.filter-experience:checked')).map(cb => cb.value);
    const types = Array.from(document.querySelectorAll('.filter-type:checked')).map(cb => cb.value);
    
    filteredJobsList = jobs.filter(job => {
        // Keyword Search check
        const matchesKeyword = !searchVal || 
            job.title.toLowerCase().includes(searchVal) || 
            job.company.toLowerCase().includes(searchVal) || 
            job.description.toLowerCase().includes(searchVal) ||
            job.skills.some(s => s.toLowerCase().includes(searchVal));
            
        // Filter checks
        const matchesLocation = locations.length === 0 || locations.includes(job.location);
        const matchesExperience = experiences.length === 0 || experiences.includes(job.experience);
        const matchesType = types.length === 0 || types.includes(job.type);
        
        return matchesKeyword && matchesLocation && matchesExperience && matchesType;
    });
    
    currentPage = 1;
    renderJobsList(filteredJobsList);
}

// Hook Search Actions
function initSearchPage() {
    initJobsDatabase();
    
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            applyJobFilters();
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            applyJobFilters();
        });
    }
    
    // Checkboxes change listeners
    document.querySelectorAll('.filter-sidebar input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', () => {
            applyJobFilters();
        });
    });
    
    // Initial Run
    filteredJobsList = getJobs();
    renderJobsList(filteredJobsList);
}

// Global Exports
window.initJobsDatabase = initJobsDatabase;
window.getJobs = getJobs;
window.addJob = addJob;
window.submitApplication = submitApplication;
window.initSearchPage = initSearchPage;
