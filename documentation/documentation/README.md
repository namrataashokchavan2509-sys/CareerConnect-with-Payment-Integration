# CareerConnect – Full-Stack Career & Internship Management Platform

CareerConnect is a full-stack web application that connects students with recruiters and helps administrators manage users, opportunities, applications, and internship programme payments.

## Main features

### Student
- Register and log in.
- Maintain an academic and professional profile.
- Upload a PDF resume.
- Browse available jobs and internships.
- Apply to opportunities with a cover letter.
- Track application status.
- Pay the programme fee for eligible accepted internships through Razorpay Checkout.
- View payment status.

### Recruiter
- Register and log in.
- Create and manage job and internship opportunities.
- View applicants for their own opportunities.
- Review applicant profiles and resumes.
- Update application status.

### Administrator
- Manage registered users and their approval/active status.
- Moderate job and internship postings.
- Review applications.
- View payment records and payment summaries.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, HTML, CSS |
| Backend | Python, Flask |
| Database | SQLite, Flask-SQLAlchemy |
| Authentication | JWT-based authentication |
| HTTP communication | Axios |
| Payment integration | Razorpay Checkout (test mode during development) |

## Repository structure

```text
CareerConnect-FullStack/
├── backend/
│   ├── app.py                  # Application entry point (adjust if named differently)
│   ├── routes.py               # API routes (project route files may be split by blueprint)
│   ├── models.py               # Database models (if maintained in this file)
│   ├── .env.example            # Environment variable template
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
├── documentation/
│   ├── README.md
│   ├── setup.md
│   ├── architecture.md
│   ├── database.md
│   ├── api-reference.md
│   ├── payment-integration.md
│   └── testing.md
└── .gitignore
```

> The tree is a documentation template.

## Getting started

See [setup.md](setup.md) for local setup instructions.

## Security note

Do not commit `.env` files, Razorpay Key Secrets, JWT secrets, database files containing real user information, uploaded resumes, or other private credentials. Use `.env.example` files containing placeholders only. The included Razorpay integration is described as test-mode integration; do not use real payments until production credentials, domain settings, webhook/verification handling, and deployment security have been reviewed.

## Project documentation

- [Setup guide](setup.md)
- [System architecture](architecture.md)
- [Database design](database.md)
- [API reference](api-reference.md)
- [Razorpay payment integration](payment-integration.md)
- [Testing checklist](testing.md)
