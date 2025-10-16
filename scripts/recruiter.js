function showTab(tabName) {
  const tabContents = document.querySelectorAll('.tab-content');
  tabContents.forEach(content => content.classList.remove('active'));
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(button => button.classList.remove('active'));
  const selectedContent = document.getElementById(tabName + '-content');
  if (selectedContent) selectedContent.classList.add('active');
  const clickedButton = event.target.closest('.tab-btn');
  if (clickedButton) clickedButton.classList.add('active');
  loadMyJobs(tabName);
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

function showPostJobModal() {
  const modal = document.getElementById('postJobModal');
  if (modal) {
    modal.style.display = 'block';
    modal.classList.add('show');
    if (!editingJobId) {
      document.getElementById('jobModalTitle').innerText = 'Post a New Job';
      document.getElementById('jobModalButton').innerText = 'Post Job';
      document.getElementById('postJobForm').reset();
    }
  }
}

function showPostProjectModal() {
  const modal = document.getElementById('postProjectModal');
  if (modal) {
    modal.style.display = 'block';
    modal.classList.add('show');
  }
}

function showPostInternshipModal() {
  const modal = document.getElementById('postInternshipModal');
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

window.onclick = function(event) {
  const modals = ['loginModal', 'registerModal', 'postJobModal', 'postProjectModal', 'postInternshipModal'];
  modals.forEach(modalId => {
    const modal = document.getElementById(modalId);
    if (event.target === modal) {
      closeModal(modalId);
    }
  });
};

let editingJobId = null;

document.addEventListener('DOMContentLoaded', function() {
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
          loadMyJobs('jobs');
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
      const company = document.getElementById('registerCompany').value;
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
          body: JSON.stringify({
            name,
            email,
            password,
            userType: 'recruiter',
            company
          })
        });
        const data = await response.json();
        if (response.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          alert('Registration successful!');
          closeModal('registerModal');
          updateAuthUI(data.user);
          loadMyJobs('jobs');
        } else {
          alert(data.message || 'Registration failed');
        }
      } catch (error) {
        console.error('Registration error:', error);
        alert('Registration failed. Please try again.');
      }
    });
  }

  // Post Job
  const postJobForm = document.getElementById('postJobForm');
  if (postJobForm) {
    postJobForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to post a job');
        showLogin();
        return;
      }
      const jobData = {
        title: document.getElementById('jobTitle').value,
        company: document.getElementById('jobCompany').value,
        location: document.getElementById('jobLocation').value,
        salary: document.getElementById('jobSalary').value,
        description: document.getElementById('jobDescription').value,
        requirements: document.getElementById('jobRequirements').value,
        type: document.getElementById('jobType').value,
        category: 'job'
      };
      try {
        let response;
        if (editingJobId) {
          response = await fetch(`http://localhost:3000/api/jobs/${editingJobId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(jobData)
          });
        } else {
          response = await fetch('http://localhost:3000/api/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(jobData)
          });
        }
        const data = await response.json();
        if (response.ok) {
          alert(editingJobId ? 'Job updated successfully!' : 'Job posted successfully!');
          editingJobId = null;
          closeModal('postJobModal');
          postJobForm.reset();
          document.getElementById('jobModalTitle').innerText = 'Post a New Job';
          document.getElementById('jobModalButton').innerText = 'Post Job';
          loadMyJobs('jobs');
        } else {
          alert(data.message || 'Failed to save job');
        }
      } catch (error) {
        console.error('Error saving job:', error);
        alert('Failed to save job. Please try again.');
      }
    });
  }

  // Post Project
  const postProjectForm = document.getElementById('postProjectForm');
  if (postProjectForm) {
    postProjectForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to post a project');
        showLogin();
        return;
      }
      const projectData = {
        title: document.getElementById('projectTitle').value,
        company: JSON.parse(localStorage.getItem('user'))?.company || 'Freelance',
        location: 'Remote',
        salary: document.getElementById('projectBudget').value,
        description: `Duration: ${document.getElementById('projectDuration').value} months\nSkills: ${document.getElementById('projectSkills').value}\n${document.getElementById('projectDescription').value}`,
        requirements: document.getElementById('projectSkills').value,
        type: 'contract',
        category: 'freelance'
      };
      try {
        const response = await fetch('http://localhost:3000/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(projectData)
        });
        const data = await response.json();
        if (response.ok) {
          alert('Project posted successfully!');
          closeModal('postProjectModal');
          postProjectForm.reset();
          loadMyJobs('freelancers');
        } else {
          alert(data.message || 'Failed to post project');
        }
      } catch (error) {
        console.error('Error posting project:', error);
        alert('Failed to post project. Please try again.');
      }
    });
  }

  // Post Internship
  const postInternshipForm = document.getElementById('postInternshipForm');
  if (postInternshipForm) {
    postInternshipForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to post an internship');
        showLogin();
        return;
      }
      const internshipData = {
        title: document.getElementById('internshipTitle').value,
        company: document.getElementById('internshipCompany').value,
        location: document.getElementById('internshipLocation').value,
        salary: document.getElementById('internshipPay').value,
        description: document.getElementById('internshipDescription').value,
        requirements: '',
        type: 'part-time',
        category: 'internship'
      };
      try {
        const response = await fetch('http://localhost:3000/api/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(internshipData)
        });
        const data = await response.json();
        if (response.ok) {
          alert('Internship posted successfully!');
          closeModal('postInternshipModal');
          postInternshipForm.reset();
          loadMyJobs('internships');
        } else {
          alert(data.message || 'Failed to post internship');
        }
      } catch (error) {
        console.error('Error posting internship:', error);
        alert('Failed to post internship. Please try again.');
      }
    });
  }

  loadMyJobs('jobs');
  checkAuthStatus();
});

async function loadMyJobs(tabName = 'jobs') {
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    const response = await fetch('http://localhost:3000/api/jobs/my-jobs', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const jobs = await response.json();

    // Clear all containers each time
    const jobContainer = document.querySelector('.posted-jobs');
    const projectContainer = document.querySelector('.posted-projects');
    const internshipContainer = document.querySelector('.posted-internships');
    if (jobContainer) jobContainer.innerHTML = '';
    if (projectContainer) projectContainer.innerHTML = '';
    if (internshipContainer) internshipContainer.innerHTML = '';

    let filteredJobs = [];
    if (tabName === 'jobs') {
      filteredJobs = jobs.filter(job => job.category === 'job');
      filteredJobs.forEach(job => {
        if (jobContainer) jobContainer.appendChild(createRecruiterJobCard(job));
      });
      const jobsContent = document.getElementById('jobs-content');
const hasJobs = jobsContent.querySelectorAll('.job-card').length > 0;
if (hasJobs) {
  jobsContent.classList.add('jobs-present');
} else {
  jobsContent.classList.remove('jobs-present');
}

    } else if (tabName === 'freelancers') {
      filteredJobs = jobs.filter(job => job.category === 'freelance');
      filteredJobs.forEach(job => {
        if (projectContainer) projectContainer.appendChild(createRecruiterJobCard(job));
      });
    } else if (tabName === 'internships') {
      filteredJobs = jobs.filter(job => job.category === 'internship');
      filteredJobs.forEach(job => {
        if (internshipContainer) internshipContainer.appendChild(createRecruiterJobCard(job));
      });
    }
  } catch (error) {
    console.error('Error loading jobs:', error);
  }
}

function createRecruiterJobCard(job) {
  const card = document.createElement('div');
  card.className = 'job-card';
  card.innerHTML = `
    <div class="job-header">
      <h4>${job.title}</h4>
      <div class="job-status">
        <span class="status ${job.status}">${job.status}</span>
        <span class="applicants">${job.applicants.length} applicants</span>
      </div>
    </div>
    <p class="company">${job.company}</p>
    <p class="location">${job.location}</p>
    <p class="salary">${job.salary}</p>
    <p class="description">${job.description}</p>
    <div class="job-actions">
      <button class="btn" onclick="viewApplicants('${job.id}')">View Applicants</button>
      <button class="btn btn-primary" onclick="editJob('${job.id}')">Edit Job</button>
      <button class="btn btn-danger" onclick="closeJob('${job.id}')">Close Job</button>
    </div>
  `;
  return card;
}

async function viewApplicants(jobId) {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:3000/api/jobs/${jobId}/applications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const applications = await response.json();
    if (applications.length === 0) {
      alert('No applications yet.');
    } else {
      let message = 'Applications:\n\n';
      applications.forEach((app, i) => {
        message += `${i + 1}. ${app.applicant.name} (${app.applicant.email})\n`;
        message += `   Status: ${app.status}\n`;
        message += `   Applied: ${new Date(app.appliedAt).toLocaleDateString()}\n\n`;
      });
      alert(message);
    }
  } catch (error) {
    console.error('Error loading applications:', error);
    alert('Failed to load applications.');
  }
}

async function editJob(jobId) {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Please login first.');
    showLogin();
    return;
  }
  try {
    const response = await fetch(`http://localhost:3000/api/jobs/${jobId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const job = await response.json();
    if (!job) {
      alert('Job not found');
      return;
    }
    document.getElementById('jobModalTitle').innerText = 'Edit Job';
    document.getElementById('jobModalButton').innerText = 'Update Job';
    document.getElementById('jobTitle').value = job.title || '';
    document.getElementById('jobCompany').value = job.company || '';
    document.getElementById('jobLocation').value = job.location || '';
    document.getElementById('jobSalary').value = job.salary || '';
    document.getElementById('jobDescription').value = job.description || '';
    document.getElementById('jobRequirements').value = job.requirements || '';
    document.getElementById('jobType').value = job.type || '';
    editingJobId = jobId;
    const modal = document.getElementById('postJobModal');
    if (modal) {
      modal.style.display = 'block';
      modal.classList.add('show');
    }
  } catch (error) {
    console.error('Edit job error:', error);
    alert('Error loading job details');
  }
}

async function closeJob(jobId) {
  if (!confirm('Are you sure you want to close this job?')) return;
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Please login first.');
    showLogin();
    return;
  }
  try {
    const response = await fetch(`http://localhost:3000/api/jobs/${jobId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      alert('Job closed successfully!');
      loadMyJobs('jobs');
    } else {
      alert(data.message || 'Failed to close job');
    }
  } catch (error) {
    console.error('Close job error:', error);
    alert('Error closing job');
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
  if (token && user) {
    updateAuthUI(user);
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.reload();
}

// Attaching to window for inline onclicks
window.editJob = editJob;
window.closeJob = closeJob;
window.viewApplicants = viewApplicants;
window.showLogin = showLogin;
window.showRegister = showRegister;
window.showPostJobModal = showPostJobModal;
window.showPostProjectModal = showPostProjectModal;
window.showPostInternshipModal = showPostInternshipModal;
window.closeModal = closeModal;
window.showTab = showTab;
