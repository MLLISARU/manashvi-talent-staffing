/* ==========================================
   Manashvi Talent - Core UI Script (app.js)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Toggle Management
    initTheme();

    // 2. Mobile Menu Toggler
    initMobileMenu();

    // 3. Scroll Reveal & Sticky Nav
    initScrollEffects();

    // 4. Loading Spinner Dismissal
    dismissLoader();

    // 5. Floating AI Chatbot
    initChatbot();

    // 6. Notifications Toggle
    initNotifications();

    // 7. Sync Portal Navigation Headers
    syncHeaderAuth();
});

/* Loader Dismissal */
function dismissLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 500);
        }, 300);
    }
}

/* Theme Setup & LocalStorage Persistence */
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    if (!themeBtn) return;
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
    }
    
    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        showToast(`Theme switched to ${newTheme} mode!`);
    });
}

/* Mobile Menu Toggle */
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    
    if (!hamburger || !navMenu) return;
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

/* Scroll Effects - Sticky Nav & Intersection Observer Counters */
function initScrollEffects() {
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Stats counter animation on viewport entry
    const stats = document.querySelectorAll('.stat-number');
    if (stats.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const endValue = parseInt(target.getAttribute('data-count'), 10);
                    animateCounter(target, endValue);
                    observer.unobserve(target);
                }
            });
        }, { threshold: 0.5 });
        
        stats.forEach(stat => observer.observe(stat));
    }
}

function animateCounter(element, targetValue) {
    let start = 0;
    const duration = 1500;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function outQuad
        const easedProgress = progress * (2 - progress);
        const currentValue = Math.floor(easedProgress * targetValue);
        
        element.textContent = currentValue + (element.getAttribute('data-suffix') || '');
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = targetValue + (element.getAttribute('data-suffix') || '');
        }
    }
    
    requestAnimationFrame(update);
}

/* AI Chatbot Widgets */
function initChatbot() {
    const toggle = document.getElementById('chat-toggle');
    const windowEl = document.getElementById('chat-window');
    const close = document.getElementById('chat-close');
    const send = document.getElementById('chat-send');
    const input = document.getElementById('chat-input');
    const messages = document.getElementById('chat-messages');
    
    if (!toggle || !windowEl) return;
    
    toggle.addEventListener('click', () => {
        windowEl.classList.toggle('active');
    });
    
    if (close) {
        close.addEventListener('click', () => {
            windowEl.classList.remove('active');
        });
    }
    
    function sendMessage() {
        const text = input.value.trim();
        if (!text) return;
        
        // User message
        appendChatMessage('user', text);
        input.value = '';
        
        // Simulated AI response
        setTimeout(() => {
            const reply = generateBotResponse(text);
            appendChatMessage('bot', reply);
        }, 800);
    }
    
    if (send) send.addEventListener('click', sendMessage);
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }
}

function appendChatMessage(sender, text) {
    const messages = document.getElementById('chat-messages');
    if (!messages) return;
    
    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender}`;
    msg.textContent = text;
    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
}

function generateBotResponse(input) {
    const text = input.toLowerCase();
    
    if (text.includes('hi') || text.includes('hello') || text.includes('hey')) {
        return "Hello! I am the Manashvi Talent AI Recruiter. How can I help you today? Ask me about 'jobs', 'hiring', or 'resume'.";
    }
    if (text.includes('job') || text.includes('work') || text.includes('apply')) {
        return "We have dozens of open IT roles! Head to our Job Listings page, or tell me your primary skills (e.g. 'React', 'Python') so I can search them.";
    }
    if (text.includes('hire') || text.includes('employer') || text.includes('staffing')) {
        return "Employers can post jobs in our Employers panel and track candidates. Reach out to our Sales via our Contact page for customized RPO strategies.";
    }
    if (text.includes('resume') || text.includes('cv')) {
        return "You can parse your resume on our Candidate dashboard to instantly auto-fill credentials! Try uploading a PDF or DOCX file there.";
    }
    if (text.includes('react') || text.includes('javascript') || text.includes('frontend')) {
        return "Found match: 'Front-End Architect' role available. Salary: $120,000 - $140,000. Try searching it in our Jobs tab!";
    }
    if (text.includes('python') || text.includes('backend') || text.includes('java')) {
        return "I found 'Senior backend engineer' positions. Head to the Jobs page to apply directly!";
    }
    return "Interesting query! Manashvi Talent provides expert IT, Permanent, and Contract Sourcing. You can contact us at contact@manashvitalent.in.";
}

/* Toast System */
function showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <span>${message}</span>
        <span class="toast-close" style="cursor:pointer;opacity:0.6;">&times;</span>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove after 4 seconds
    const autoRemove = setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
    
    toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(autoRemove);
        toast.remove();
    });
}

/* Notifications Display System */
function initNotifications() {
    const toggle = document.getElementById('notif-toggle');
    const dropdown = document.getElementById('notif-dropdown');
    if (!toggle || !dropdown) return;
    
    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('active');
    });
    
    document.addEventListener('click', () => {
        dropdown.classList.remove('active');
    });
}

/* Sync Navbar Logged In State */
function syncHeaderAuth() {
    const navMenu = document.getElementById('nav-menu');
    if (!navMenu) return;
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Clear dynamic auth buttons first
    const existingDynamic = document.querySelectorAll('.dynamic-auth');
    existingDynamic.forEach(el => el.remove());
    
    if (currentUser) {
        // Logged in
        let panelLink = 'candidates.html';
        if (currentUser.role === 'employer') {
            panelLink = 'employers.html';
        } else if (currentUser.role === 'admin') {
            panelLink = 'dashboard.html';
        }
        
        // Add Dashboard link
        const dashLi = document.createElement('li');
        dashLi.className = 'dynamic-auth';
        dashLi.innerHTML = `<a href="${panelLink}" class="nav-link">Workspace</a>`;
        navMenu.appendChild(dashLi);
        
        // Add Logout Button in nav controls
        const controls = document.querySelector('.nav-controls');
        if (controls) {
            const logoutBtn = document.createElement('button');
            logoutBtn.className = 'btn btn-secondary btn-sm dynamic-auth';
            logoutBtn.textContent = 'Logout';
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('currentUser');
                showToast('Logged out successfully.');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 800);
            });
            controls.appendChild(logoutBtn);
        }
    } else {
        // Logged out
        const loginLi = document.createElement('li');
        loginLi.className = 'dynamic-auth';
        loginLi.innerHTML = `<a href="login.html" class="nav-link">Login</a>`;
        navMenu.appendChild(loginLi);
        
        const controls = document.querySelector('.nav-controls');
        if (controls) {
            const signupA = document.createElement('a');
            signupA.className = 'btn btn-primary btn-sm dynamic-auth';
            signupA.href = 'register.html';
            signupA.textContent = 'Register';
            controls.appendChild(signupA);
        }
    }
}
// Export showToast to global window
window.showToast = showToast;
