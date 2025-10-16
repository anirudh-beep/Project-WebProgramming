const USERS_FILE = './users.json';
const JOBS_FILE = './jobs.json';

function loadUsers() {
  try { users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')); }
  catch { users = []; }
}
function saveUsers() { fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)); }

function loadJobs() {
  try { jobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf8')); }
  catch { jobs = []; }
}
function saveJobs() { fs.writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2)); }

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Setup multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});
const upload = multer({ storage });

// In-memory storage
let users = [];
let jobs = [];
loadUsers();
loadJobs();

let applications = [];

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// JWT Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access token required' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

// Static routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../index.html')));
app.get('/job-seeker.html', (req, res) => res.sendFile(path.join(__dirname, '../job-seeker.html')));
app.get('/job-recruiter.html', (req, res) => res.sendFile(path.join(__dirname, '../job-recruiter.html')));

// Register User
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password, userType, company } = req.body;
        const exists = users.find(u => u.email === email);
        if (exists) return res.status(400).json({ message: 'User already exists' });

        const hashed = await bcrypt.hash(password, 10);
        const user = {
            id: Date.now().toString(),
            name,
            email,
            password: hashed,
            userType,
            company: userType === 'recruiter' ? company : undefined,
            createdAt: new Date()
        };
        users.push(user);
        const token = jwt.sign({ userId: user.id, email: user.email, userType: user.userType }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({ message: 'User created', token, user: { id: user.id, name: user.name, email: user.email, userType: user.userType, company: user.company }});
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// Login User
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = users.find(u => u.email === email);
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ userId: user.id, email: user.email, userType: user.userType }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ message: 'Login successful', token, user: { id: user.id, name: user.name, email: user.email, userType: user.userType, company: user.company }});
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// Get all jobs with filtering
app.get('/api/jobs', (req, res) => {
    try {
        let { category, type, location, search } = req.query;
        let filtered = jobs.filter(j => j.status === 'active');
        if (category) filtered = filtered.filter(j => j.category === category);
        if (type) filtered = filtered.filter(j => j.type === type);
        if (location && location !== 'All Locations') {
            filtered = filtered.filter(j => j.location.toLowerCase().includes(location.toLowerCase()))
        }
        if (search) {
            const s = search.toLowerCase();
            filtered = filtered.filter(j =>
                j.title.toLowerCase().includes(s) || j.description.toLowerCase().includes(s) || j.company.toLowerCase().includes(s)
            );
        }
        const withUser = filtered.map(job => {
            const user = users.find(u => u.id === job.postedBy);
            return { ...job, postedBy: { name: user ? user.name : 'Unknown', company: user ? user.company : 'Unknown' } };
        });
        res.json(withUser);
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Error fetching jobs' });
    }
});

// Post job/project/internship
app.post('/api/jobs', authenticateToken, (req, res) => {
    try {
        const { title, company, location, salary, description, requirements, type, category } = req.body;
        if (!category || !title) return res.status(400).json({ message: 'Category and title required.' });
        const jobData = {
            id: Date.now().toString(),
            title, company, location, salary, description, requirements, type, category,
            postedBy: req.user.userId,
            status: 'active',
            applicants: [],
            createdAt: new Date()
        };
        jobs.push(jobData);
        res.status(201).json({ message: 'Job posted', job: jobData });
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Error posting job' });
    }
});

// Get jobs posted by user
app.get('/api/jobs/my-jobs', authenticateToken, (req, res) => {
    try {
        const userJobs = jobs.filter(j => j.postedBy === req.user.userId);
        res.json(userJobs);
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Error fetching your jobs' });
    }
});

// Get job by ID
app.get('/api/jobs/:id', authenticateToken, (req, res) => {
    try {
        const job = jobs.find(j => j.id === req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (job.postedBy !== req.user.userId) return res.status(403).json({ message: 'Not authorized' });
        res.json(job);
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Server error' });
    }
});

// Edit job
app.put('/api/jobs/:id', authenticateToken, (req, res) => {
    const idx = jobs.findIndex(j => j.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Job not found' });
    if (jobs[idx].postedBy !== req.user.userId) return res.status(403).json({ message: 'Not authorized' });
    jobs[idx] = {...jobs[idx], ...req.body};
    res.json({ message: 'Job updated', job: jobs[idx] });
});

// Delete job
app.delete('/api/jobs/:id', authenticateToken, (req, res) => {
    const idx = jobs.findIndex(j => j.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Job not found' });
    if (jobs[idx].postedBy !== req.user.userId) return res.status(403).json({ message: 'Not authorized' });
    jobs.splice(idx, 1);
    res.json({ message: 'Job deleted' });
});

// Updated Apply to job with file upload handling
app.post('/api/applications', authenticateToken,
    multer().fields([
        { name: 'resume', maxCount: 1 },
        { name: 'certifications', maxCount: 5 }
    ]),
    (req, res) => {
        try {
            const {
                jobId, coverLetter, fullName, emailAddress, phoneNumber, skills, additionalInfo
            } = req.body;

            if (!jobId) return res.status(400).json({ message: 'Job ID is required' });

            const existing = applications.find(a => a.jobId === jobId && a.applicantId === req.user.userId);
            if (existing) return res.status(400).json({ message: 'Already applied' });

            let resumeFile = null;
            let certificationFiles = [];

            if (req.files) {
                if (req.files['resume'] && req.files['resume'][0]) {
                    resumeFile = req.files['resume'][0].originalname; // For demo, store original name
                }
                if (req.files['certifications']) {
                    certificationFiles = req.files['certifications'].map(f => f.originalname);
                }
            }

            const application = {
                id: Date.now().toString(),
                jobId,
                applicantId: req.user.userId,
                fullName, emailAddress, phoneNumber,
                skills: skills ? skills.split(',').map(s => s.trim()) : [],
                coverLetter, additionalInfo,
                resumeFile, certificationFiles,
                status: 'pending',
                appliedAt: new Date()
            };

            applications.push(application);

            const job = jobs.find(j => j.id === jobId);
            if (job) job.applicants.push(req.user.userId);

            res.status(201).json({ message: 'Application submitted', application });
        } catch(e) {
            console.error(e);
            res.status(500).json({ message: 'Error submitting application' });
        }
    }
);

// Get my applications
app.get('/api/applications/my-applications', authenticateToken, (req, res) => {
    try {
        const userApps = applications.filter(a => a.applicantId === req.user.userId).map(app => {
            const job = jobs.find(j => j.id === app.jobId);
            return { ...app, job: job ? { title: job.title, company: job.company, location: job.location } : null};
        });
        res.json(userApps);
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Error fetching applications' });
    }
});

// Get applications for a job - recruiter only
app.get('/api/jobs/:jobId/applications', authenticateToken, (req, res) => {
    try {
        const job = jobs.find(j => j.id === req.params.jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (job.postedBy !== req.user.userId) return res.status(403).json({ message: 'Not authorized' });
        const jobApps = applications.filter(a => a.jobId === req.params.jobId).map(app => {
            const applicant = users.find(u => u.id === app.applicantId);
            return {
                ...app,
                applicant: applicant ? { name: applicant.name, email: applicant.email } : null
            };
        });
        res.json(jobApps);
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Error fetching applications' });
    }
});

// User profile
app.get('/api/profile', authenticateToken, (req, res) => {
    try {
        const user = users.find(u => u.id === req.user.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });
        const { password, ...safeUser } = user;
        res.json(safeUser);
    } catch(e) {
        console.error(e);
        res.status(500).json({ message: 'Error fetching profile' });
    }
});

// Sample data injection
function addSampleData() {
    if(users.length === 0){
        users.push({
            id: '1',
            name: 'John Doe',
            email: 'john@example.com',
            password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
            userType: 'seeker',
            createdAt: new Date()
        });
        users.push({
            id: '2',
            name: 'Jane Smith',
            email: 'jane@company.com',
            password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
            userType: 'recruiter',
            company: 'TechCorp Inc.',
            createdAt: new Date()
        });
        jobs.push({
            id: '1',
            title: 'Senior Frontend Developer',
            company: 'TechCorp Inc.',
            location: 'San Francisco, CA',
            salary: '$80,000 - $120,000',
            description: 'We are looking for an experienced frontend developer to join our team.',
            requirements: 'React, JavaScript, CSS, 3+ years experience',
            type: 'full-time',
            category: 'job',
            postedBy: '2',
            status: 'active',
            applicants: [],
            createdAt: new Date()
        });
        jobs.push({
            id: '2',
            title: 'Marketing Manager',
            company: 'GrowthCo',
            location: 'New York, NY',
            salary: '$60,000 - $90,000',
            description: 'Lead our marketing initiatives and drive growth for our products.',
            requirements: 'Marketing experience, Analytics, Strategy, 2+ years experience',
            type: 'full-time',
            category: 'job',
            postedBy: '2',
            status: 'active',
            applicants: [],
            createdAt: new Date()
        });
        jobs.push({
            id: '3',
            title: 'E-commerce Website Development',
            company: 'Freelance Project',
            location: 'Remote',
            salary: '$2,000 - $3,500',
            description: 'Create a modern e-commerce website with payment integration.',
            requirements: 'WordPress, WooCommerce, PHP, E-commerce experience',
            type: 'contract',
            category: 'freelance',
            postedBy: '2',
            status: 'active',
            applicants: [],
            createdAt: new Date()
        });
        jobs.push({
            id: '4',
            title: 'Software Development Intern',
            company: 'InnovateTech',
            location: 'Remote',
            salary: '$20/hour',
            description: 'Join our development team and work on real projects.',
            requirements: 'Python, Django, Learning attitude, Basic programming knowledge',
            type: 'part-time',
            category: 'internship',
            postedBy: '2',
            status: 'active',
            applicants: [],
            createdAt: new Date()
        });
    }
}
addSampleData();

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT}`);

    console.log('Sample users:');
    console.log('Seeker: john@example.com / password');
    console.log('Recruiter: jane@company.com / password');
});