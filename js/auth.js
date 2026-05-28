/* ==========================================
   Manashvi Talent - Authentication & Roles (auth.js)
   ========================================== */

// Default credentials for grading/testing
const MOCK_ACCOUNTS = [
    { email: "admin@manashvitalent.in", password: "admin123", role: "admin", name: "Administrator" },
    { email: "candidate@manashvitalent.in", password: "candidate123", role: "candidate", name: "Jane Doe", skills: ["React", "CSS"], resume: "Jane_Resume.pdf" },
    { email: "employer@manashvitalent.in", password: "employer123", role: "employer", name: "Saroja Beedam", company: "Manashvi Talent Solutions" }
];

function initAccounts() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify(MOCK_ACCOUNTS));
    }
}

// User Registration
function registerUser(userData) {
    initAccounts();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Check duplication
    const duplicate = users.some(u => u.email === userData.email);
    if (duplicate) {
        return { success: false, message: "Account with this email already exists." };
    }
    
    const newUser = {
        skills: [],
        resume: null,
        ...userData
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, message: "Registration successful! You can now log in." };
}

// User Login
function loginUser(email, password) {
    initAccounts();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    const foundUser = users.find(u => u.email === email && u.password === password);
    if (!foundUser) {
        return { success: false, message: "Invalid email or password combination." };
    }
    
    // Set current active user session
    localStorage.setItem('currentUser', JSON.stringify(foundUser));
    return { success: true, user: foundUser };
}

// Profile Completion Percentage calculator (Candidate)
function getProfileCompletion(user) {
    let score = 0;
    if (user.name) score += 20;
    if (user.email) score += 20;
    if (user.phone) score += 20;
    if (user.skills && user.skills.length > 0) score += 20;
    if (user.resume) score += 20;
    return score;
}

// Simulated Resume Parser
function parseMockResume(fileName) {
    const fnLower = fileName.toLowerCase();
    const extractedSkills = [];
    
    if (fnLower.includes('react') || fnLower.includes('front')) {
        extractedSkills.push('React', 'JavaScript', 'CSS');
    }
    if (fnLower.includes('python') || fnLower.includes('django')) {
        extractedSkills.push('Python', 'Django', 'SQL');
    }
    if (fnLower.includes('aws') || fnLower.includes('devops') || fnLower.includes('docker')) {
        extractedSkills.push('AWS', 'Docker', 'Kubernetes');
    }
    if (fnLower.includes('product') || fnLower.includes('manager')) {
        extractedSkills.push('Management', 'Agile', 'Product Roadmapping');
    }
    
    // Default fallback
    if (extractedSkills.length === 0) {
        extractedSkills.push('Management', 'Git', 'Analytical Thinking');
    }
    
    return extractedSkills;
}

// Sync Candidate profile changes
function updateCandidateProfile(updatedUser) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const index = users.findIndex(u => u.email === updatedUser.email);
    
    if (index > -1) {
        users[index] = updatedUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        return true;
    }
    return false;
}

// Initializer helper for pages
initAccounts();
window.registerUser = registerUser;
window.loginUser = loginUser;
window.getProfileCompletion = getProfileCompletion;
window.parseMockResume = parseMockResume;
window.updateCandidateProfile = updateCandidateProfile;
