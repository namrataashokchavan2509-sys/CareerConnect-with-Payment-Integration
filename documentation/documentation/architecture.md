# System Architecture

## Overview

CareerConnect follows a client-server architecture. The React frontend communicates with a Flask REST API using HTTP requests. The backend authenticates users, applies role-based access control, performs business logic, and reads/writes data through SQLAlchemy to an SQLite database.

```text
+-----------------------------+
|       React Frontend        |
| Student | Recruiter | Admin |
+--------------+--------------+
               |
          Axios / HTTP
        JWT Authorization
               |
+--------------v--------------+
|          Flask API          |
| Authentication and roles    |
| Users, jobs, applications   |
| Resume handling             |
| Payment order and verify    |
+--------------+--------------+
               |
          SQLAlchemy ORM
               |
+--------------v--------------+
|          SQLite DB          |
| Users, Jobs, Applications   |
| Payments                    |
+-----------------------------+

For eligible internship payments:
Flask backend <----> Razorpay API
React frontend  <----> Razorpay Checkout (checkout UI)
```

## Main components

### Frontend
- React components render role-specific dashboards and forms.
- React Router manages navigation.
- Axios communicates with the backend API.
- The authentication token is attached to API requests through an Axios request interceptor.
- The UI displays application and payment states returned by the backend.

### Backend
- Flask exposes API endpoints.
- Authentication identifies the logged-in user.
- Role-based decorators restrict student, recruiter, and administrator operations.
- SQLAlchemy models represent users, opportunities, applications, and payments.
- Resume upload handling validates uploaded PDF files.

### Database
SQLite stores application data during development. SQLAlchemy provides the object-relational mapping between Python models and database tables.

### External payment service
Razorpay Checkout is used for the payment interface. The backend creates an order and later verifies the payment response. A payment should be marked as paid only after successful server-side verification.

## Main workflows

### Application workflow
1. A student signs in and browses opportunities.
2. The student submits an application.
3. The recruiter reviews the application.
4. The recruiter updates the application status.
5. The student can view the updated status.

### Internship payment workflow
1. A recruiter accepts an eligible internship application.
2. The student selects the payment option.
3. The backend creates or reuses a Razorpay order and records a pending payment.
4. Razorpay Checkout opens in the frontend.
5. The frontend sends the payment response to the backend.
6. The backend verifies the signature and payment details.
7. The payment is marked paid only after successful verification.
