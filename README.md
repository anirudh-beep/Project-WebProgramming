# JobFinder - Job Search Platform

A comprehensive job search platform that connects job seekers with recruiters, offering opportunities in full-time jobs, freelance projects, and internships.

## Features

### For Job Seekers
- Browse full-time jobs, freelance projects, and internships
- Search and filter opportunities by location, category, and keywords
- Apply to jobs and submit proposals for freelance work
- Track application status
- User authentication and profile management

### For Job Recruiters
- Post full-time jobs, freelance projects, and internships
- Manage posted opportunities
- View and manage applications
- Track applicant information
- Company profile management

## Technology Stack

### Frontend
- HTML5
- CSS3 (with modern features like Grid and Flexbox)
- Vanilla JavaScript
- Responsive design for mobile and desktop

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests

## Project Structure

```
Project/
├── index.html              # Landing page
├── job-seeker.html         # Job seeker interface
├── job-recruiter.html      # Job recruiter interface
├── styles/
│   ├── main.css           # Main styles
│   ├── seeker.css         # Job seeker specific styles
│   └── recruiter.css      # Job recruiter specific styles
├── scripts/
│   ├── main.js            # Main JavaScript
│   ├── seeker.js          # Job seeker functionality
│   └── recruiter.js       # Job recruiter functionality
├── backend/
│   ├── app.js             # Express server
│   └── package.json       # Backend dependencies
└── README.md              # This file
```

## Installation and Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start MongoDB (if running locally):
```bash
mongod
```

4. Start the backend server:
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

The backend server will run on `http://localhost:3000`

### Frontend Setup

1. Open the project root directory in your browser or use a local server:
```bash
# Using Python (if installed)
python -m http.server 8000

# Using Node.js http-server (if installed globally)
npx http-server

# Or simply open index.html in your browser
```

2. Navigate to `http://localhost:8000` (or the port you're using)

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user
- `GET /api/profile` - Get user profile (requires authentication)

### Jobs
- `GET /api/jobs` - Get all jobs (with optional filters)
- `POST /api/jobs` - Post a new job (requires authentication)
- `GET /api/jobs/my-jobs` - Get jobs posted by current user
- `GET /api/jobs/:jobId/applications` - Get applications for a specific job

### Applications
- `POST /api/applications` - Submit an application
- `GET /api/applications/my-applications` - Get user's applications

## Usage

### For Job Seekers
1. Visit the homepage and click "Job Seeker"
2. Browse through Jobs, Freelance, or Internship tabs
3. Use search and filters to find relevant opportunities
4. Register/Login to apply for positions
5. Track your applications

### For Job Recruiters
1. Visit the homepage and click "Job Recruiter"
2. Register with your company information
3. Post jobs, freelance projects, or internships
4. Manage your postings and view applications
5. Review and respond to applicants

## Features in Detail

### Responsive Design
- Mobile-first approach
- Adaptive layouts for different screen sizes
- Touch-friendly interface elements

### Modern UI/UX
- Clean, professional design
- Smooth animations and transitions
- Intuitive navigation
- Accessible color schemes and typography

### Security
- Password hashing with bcrypt
- JWT token-based authentication
- Input validation and sanitization
- CORS protection

### Database Schema
- Users collection for both seekers and recruiters
- Jobs collection for all types of opportunities
- Applications collection for tracking submissions

## Development

### Adding New Features
1. Update the frontend HTML/CSS/JS as needed
2. Add corresponding API endpoints in the backend
3. Update the database schema if necessary
4. Test the integration

### Environment Variables
Create a `.env` file in the backend directory:
```
JWT_SECRET=your-super-secret-jwt-key
MONGODB_URI=mongodb://localhost:27017/jobfinder
PORT=3000
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support or questions, please open an issue in the repository or contact the development team.

