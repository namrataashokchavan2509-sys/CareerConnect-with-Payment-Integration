# CareerConnect – Smart Job and Internship Management System

CareerConnect is a web-based job and internship management platform that connects students, recruiters, and administrators through a centralized system.

The platform allows students to explore opportunities and manage applications, recruiters to publish and manage job or internship postings, and administrators to oversee users and platform activities.

## Key Features

### Student Module
- Student registration and login.
- Student profile management.
- Academic details, technical skills, certifications, and project information.
- PDF resume upload.
- Browse available job and internship opportunities.
- Apply for opportunities.
- Track application status.

### Recruiter Module
- Recruiter registration and login.
- Create, edit, close, reopen, and manage job postings.
- View applicants for their own postings.
- Review applicant profiles and application details.
- Access authorized applicant resumes.

### Admin Module
- View registered users and platform postings.
- Approve pending student and recruiter accounts.
- Suspend and reactivate user accounts.
- Safely delete eligible accounts.
- View application information.
- Manage platform activities.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| API Communication | Axios |
| Backend | Python, Flask |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcrypt |

## Project Architecture

CareerConnect/
│
├── backend/
│   ├── app.py
│   ├── routes.py
│   ├── models.py
│   ├── extensions.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── Documentation/
│   ├── 01_CareerConnect_Project_Report.docx
│   ├── 02_Setup_and_Installation.md
│   ├── 03_API_Documentation.md
│   ├── 04_Screenshots/
│   └── 05_Testing_and_Results.md
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CareerConnect

### 2. Backend Setup

Open a terminal in the backend directory:

cd backend
python -m venv venv

Activate the virtual environment on Windows:

.\venv\Scripts\Activate.ps1

Install dependencies:

pip install -r requirements.txt


Start the Flask backend:

python app.py


Backend development URL:

http://127.0.0.1:5000

### 3. Frontend Setup

Open another terminal:

cd frontend
npm install

Configure the frontend API URL in your local `.env` file:

VITE_API_URL=http://127.0.0.1:5000/api

Start the React development server:

npm run dev

Frontend development URL:

http://localhost:5173

### 4. Production Build

To generate the frontend production build:

npm run build

##  Security Features

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Administrator approval for newly registered accounts.
- Account suspension and reactivation.
- Protected resume access.
- Ownership checks for recruiter operations.
- Safe account deletion checks for linked records.

##  Testing

The application was tested during development for:

- Student, recruiter, and administrator authentication.
- Role-based authorization.
- Opportunity creation and management.
- Student application workflows.
- Application status management.
- Account approval and suspension.
- Resume upload and authorized access.
- Frontend production build.

See the `Documentation/05_Testing_and_Results.md` file for the testing record.

##  Screenshots

Application screenshots are available in the `Documentation/04_Screenshots/` directory.


##  Future Enhancements

- Email notifications for important application updates.
- Advanced job search and filtering.
- AI-based job and internship recommendations.
- Recruiter analytics dashboard.
- Production deployment and cloud database integration.

##  Project Information

**Project Name:** CareerConnect – Smart Job and Internship Management System

**Project Type:** Full-Stack Web Application

**Domain:** Web Development

**Purpose:** Academic and internship project.

## Documentation

Detailed project documentation, installation instructions, API notes, screenshots, and testing records are available in the `Documentation/` folder.

## Author

Name: NAMRATA CHAVAN

Course: Computer Science and Engineering

Project: CareerConnect – Smart Job and Internship Management System

Institution: BGMIT, Mudhol

Graduation Year: 2027