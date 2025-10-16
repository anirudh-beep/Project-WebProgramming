function showTab(tabName, event) {
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));

    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => button.classList.remove('active'));

    const selectedContent = document.getElementById(tabName + '-content');
    if (selectedContent) selectedContent.classList.add('active');

    if (event) {
        const clickedButton = event.target.closest('.tab-btn');
        if (clickedButton) clickedButton.classList.add('active');
    }

    // Load jobs for the selected tab/category (mapping plural to singular for backend)
    let backendCategory = tabName;
    if (tabName === "jobs") backendCategory = "job";
    else if (tabName === "freelance") backendCategory = "freelance";
    else if (tabName === "internship") backendCategory = "internship";

    loadJobs(backendCategory, tabName);
}

function showLogin() {
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.style.display = 'block';
        modal.classList.add('show');
    }
}

function showRegister() {
    const modal = document.getElementById('registerModal');
    if (modal) {
        modal.style.display = 'block';
        modal.classList.add('show');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show');
    }
}

// Modal for application form
function createApplicationModal() {
    // Avoid creating multiple modals
    if (document.getElementById('applicationModal')) return;

    const modalHtml = `
        <div id="applicationModal" class="modal">
            <div class="modal-content">
                <span class="close" id="closeApplicationModal">&times;</span>
                <h2>Apply for this Opportunity</h2>
                <form id="applicationForm" enctype="multipart/form-data">
                    <input type="hidden" id="appJobId" name="jobId">
                    <div class="form-group">
                        <label for="fullName">Full Name</label>
                        <input type="text" id="fullName" name="fullName" required>
                    </div>
                    <div class="form-group">
                        <label for="emailAddress">Email</label>
                        <input type="email" id="emailAddress" name="emailAddress" required>
                    </div>
                    <div class="form-group">
                        <label for="phoneNumber">Phone Number</label>
                        <input type="tel" id="phoneNumber" name="phoneNumber" pattern="\\d{10}" placeholder="10-digit number" required>
                    </div>
                    <div class="form-group">
                        <label for="skills">Skills (comma separated)</label>
                        <input type="text" id="skills" name="skills" placeholder="e.g., JavaScript, React, Python" required>
                    </div>
                    <div class="form-group">
                        <label for="certifications">Certifications (upload multiple files allowed)</label>
                        <input type="file" id="certifications" name="certifications" multiple>
                    </div>
                    <div class="form-group">
                        <label for="resume">Resume (PDF or DOCX preferred)</label>
                        <input type="file" id="resume" name="resume" accept=".pdf,.doc,.docx" required>
                    </div>
                    <div class="form-group">
                        <label for="additionalInfo">Additional Information</label>
                        <textarea id="additionalInfo" name="additionalInfo" rows="4" placeholder="Cover letter, motivation, or any relevant info"></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Submit Application</button>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // Setup close button handler
    document.getElementById('closeApplicationModal').addEventListener('click', () => {
        closeModal('applicationModal');
    });

    // Close modal when clicked outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('applicationModal');
        if (event.target === modal) {
            closeModal('applicationModal');
        }
    });

    // Form submission handler
    const applicationForm = document.getElementById('applicationForm');
    applicationForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        await submitApplicationForm();
    });
}

// Show the modal and populate with user details or blank
async function applyForJob(jobId) {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!token || !user) {
        showLogin();
        return;
    }

    createApplicationModal();

    // Fill hidden input with jobId and fill some fields from stored user info
    document.getElementById('appJobId').value = jobId;
    document.getElementById('fullName').value = user.name || '';
    document.getElementById('emailAddress').value = user.email || '';

    // Show modal
    const modal = document.getElementById('applicationModal');
    if (modal) modal.style.display = 'block';
}

// Collect form data and submit to backend
async function submitApplicationForm() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please login to apply.');
        closeModal('applicationModal');
        return;
    }

    const form = document.getElementById('applicationForm');
    const formData = new FormData(form);

    try {
        const response = await fetch('http://localhost:3000/api/applications', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData // Sending multipart form data
        });
        const result = await response.json();
        if (response.ok) {
            alert('Application submitted successfully!');
            closeModal('applicationModal');
            form.reset();
        } else {
            alert(result.message || 'Failed to submit application.');
        }
    } catch (error) {
        console.error('Error submitting application:', error);
        alert('An error occurred while submitting your application, please try again.');
    }
}

function updateAuthUI(user) {
    const authButtons = document.querySelector('.auth-buttons');
    if (authButtons && user) {
        authButtons.innerHTML = `
            <span>Welcome, ${user.name}!</span>
            <button class="btn btn-outline" onclick="logout()">Logout</button>
        `;
    }
}

function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (token && user) updateAuthUI(user);
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.reload();
}

async function loadJobs(category = "job", tabName = "jobs") {
    try {
        // Ensure backend category value matches ('job', 'freelance', 'internship')
        const url = `http://localhost:3000/api/jobs?category=${category}`;
        const response = await fetch(url);
        const jobs = await response.json();

        // Select correct job-listings container for tab
        const listingsContainer = document.querySelector(`#${tabName}-content .job-listings`);
        if (listingsContainer) {
            listingsContainer.innerHTML = '';
            jobs.forEach(job => {
                if (job.category === category) {
                    const jobCard = createJobCard(job);
                    listingsContainer.appendChild(jobCard);
                }
            });
        }
    } catch (error) {
        console.error('Error loading jobs:', error);
    }
}

function createJobCard(job) {
    const card = document.createElement('div');
    card.className = 'job-card';
    card.innerHTML = `
        <div class="job-header">
            <h4>${job.title}</h4>
            <span class="job-type">${job.type}</span>
        </div>
        <p class="company">${job.company}</p>
        <p class="location"><i class="fas fa-map-marker-alt"></i> ${job.location}</p>
        <p class="salary">${job.salary}</p>
        <p class="description">${job.description}</p>
        <div class="job-tags">
            ${job.requirements ? job.requirements.split(',').map(req => `<span class="tag">${req.trim()}</span>`).join('') : ''}
        </div>
        <button class="btn btn-primary" onclick="applyForJob('${job.id}')">
            ${job.category === 'freelance' ? 'Submit Proposal' : (job.category === 'internship' ? 'Apply for Internship' : 'Apply Now')}
        </button>
    `;
    return card;
}

// Event listeners for tab buttons with proper event passing
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', event => {
            const tabName = tab.getAttribute('onclick').match(/'(.+)'/)[1];
            showTab(tabName, event);
        });
    });

    // Login handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            try {
                const response = await fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await response.json();
                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    alert('Login successful!');
                    closeModal('loginModal');
                    updateAuthUI(data.user);
                } else {
                    alert(data.message || 'Login failed');
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('Login failed. Please try again.');
            }
        });
    }

    // Registration handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('registerName').value;
            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }

            try {
                const response = await fetch('http://localhost:3000/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password, userType: 'seeker' })
                });
                const data = await response.json();
                if (response.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    alert('Registration successful!');
                    closeModal('registerModal');
                    updateAuthUI(data.user);
                } else {
                    alert(data.message || 'Registration failed');
                }
            } catch (error) {
                console.error('Registration error:', error);
                alert('Registration failed. Please try again.');
            }
        });
    }

    // Real-time search filter
    const searchInputs = document.querySelectorAll('.search-input');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const tabContent = input.closest('.tab-content');
            if (tabContent) {
                const jobCards = tabContent.querySelectorAll('.job-card');
                jobCards.forEach(card => {
                    const text = card.textContent.toLowerCase();
                    card.style.display = text.includes(searchTerm) ? 'block' : 'none';
                });
            }
        });
    });

    checkAuthStatus();
    loadJobs("job", "jobs");
});
