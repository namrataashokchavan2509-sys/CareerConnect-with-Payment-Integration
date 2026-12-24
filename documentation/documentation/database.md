# Database Design

The project uses SQLite with Flask-SQLAlchemy. The following describes the core entities represented in the application. Confirm exact column names and relationships against the current model files before treating this as a formal schema export.

## Core entities

### User
Stores account and profile information for students, recruiters, and administrators.

Typical information includes:
- User ID
- Name and email
- Hashed password
- Role
- Account approval and active status
- Student profile details such as branch, college, CGPA, graduation year, skills, certifications, and projects
- Resume metadata/path where applicable

### Job
Stores job and internship opportunities created by recruiters.

Typical information includes:
- Job ID
- Title and description
- Opportunity type
- Programme fee
- Location and required skills
- Application deadline
- Posting status
- Recruiter ID

### Application
Connects a student to an opportunity.

Typical information includes:
- Application ID
- Student ID
- Job ID
- Cover letter
- Application status
- Applied date

The application model enforces a unique student-and-job combination so the same student cannot apply to the same opportunity more than once.

### Payment
Stores payment details associated with an application.

Typical information includes:
- Payment ID
- Application ID (unique relationship)
- Amount and status
- Payment provider
- Razorpay order ID
- Razorpay payment ID
- Razorpay signature
- Created date and paid date

## Relationships

```text
User (student) 1 ---- many Application
Job            1 ---- many Application
User (recruiter)1 ---- many Job
Application    1 ---- 0..1 Payment
```

A payment belongs to an application. The student and recruiter details related to a payment can be obtained through the application and its associated job.
