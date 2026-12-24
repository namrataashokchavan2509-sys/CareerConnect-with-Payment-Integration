# CareerConnect – Full-Stack Career & Internship Management Platform

CareerConnect is a full-stack web application designed to connect students with recruiters and simplify the process of discovering, applying for, and managing job and internship opportunities.

The platform provides separate dashboards for students, recruiters, and administrators, with role-based access control and an integrated Razorpay payment gateway for eligible internship programmes.

## Features

### Student Module
- Student registration and login.
- Manage academic and professional profiles.
- Upload PDF resumes.
- Browse job and internship opportunities.
- Apply for opportunities with a cover letter.
- Track application status.
- Make internship programme fee payments through Razorpay.
- View payment status.

### Recruiter Module
- Recruiter registration and login.
- Create and manage job and internship postings.
- View applicants for posted opportunities.
- Access applicant profiles and resumes.
- Update application statuses, including shortlisted, rejected, and accepted.
- View payment information for eligible internship applications.

### Administrator Module
- View and manage registered users.
- Approve, suspend, and reactivate accounts.
- Monitor and manage job and internship postings.
- View applications and applicant details.
- Monitor payment records and transaction information.
- View payment statistics and total revenue.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, HTML5, CSS3, JavaScript |
| Build Tool | Vite |
| Backend | Python, Flask |
| Database | SQLite |
| API Communication | Axios, REST API |
| Authentication | JWT, Flask-Bcrypt |
| Payment Gateway | Razorpay (Test Mode) |
| Version Control | Git and GitHub |

## Project Structure

```text
CareerConnect/
│
├── backend/
│   ├── routes.py
│   ├── models.py
│   ├── app.py
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── documentation/
│   ├── setup.md
│   ├── architecture.md
│   ├── database.md
│   ├── api-reference.md
│   ├── payment-integration.md
│   └── testing.md
│
├── screenshots/
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/namrataashokchavan2509-sys/CareerConnect-with-Payment-Integration.git
cd CareerConnect-with-Payment-Integration
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory and configure the required environment variables:

```env
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Add any other environment variables required by your backend configuration.

Start the Flask server using your application's configured entry point.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment configuration if required:

```env
VITE_API_URL=http://127.0.0.1:5000/api
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Payment Gateway Integration

CareerConnect integrates Razorpay to process eligible internship programme fee payments.

Payment workflow:

1. Recruiter accepts a student's internship application.
2. Student receives the option to initiate payment.
3. Backend creates a Razorpay order.
4. Razorpay Checkout opens for the student.
5. Backend verifies the payment signature and transaction details.
6. Successful verification updates the payment status to **Paid**.
7. Administrator can monitor payment records and transactions.

**Note:** Razorpay is configured in Test Mode for development and demonstration purposes. No real payments are processed.

## Security Features

- JWT-based authentication.
- Role-based authorization for students, recruiters, and administrators.
- Password hashing using Flask-Bcrypt.
- Server-side payment signature verification.
- Resume file validation.
- Environment variables for sensitive configuration.
- Restricted access to administrative operations.

## Documentation

Detailed project documentation is available in the `documentation/` directory, covering:

- Project architecture.
- Database design.
- API reference.
- Installation and setup.
- Razorpay payment integration.
- Testing procedures.

## Future Enhancements

- Email notifications for application updates.
- Advanced job search and filtering.
- Recruiter and student analytics.
- Deployment to a cloud hosting platform.
- Enhanced reporting and dashboard analytics.

## Author

**Developed as an academic full-stack project.**

GitHub Repository:  
[CareerConnect – Payment Integration](https://github.com/namrataashokchavan2509-sys/CareerConnect-with-Payment-Integration)

---

*CareerConnect – Connecting Students with Career Opportunities.*
