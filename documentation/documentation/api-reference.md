# API Reference

This is a high-level reference based on the project's described API features. Check the route decorators and blueprint prefixes in the current backend source for the exact URL paths and HTTP methods before publishing this as a definitive API contract.

## Authentication
Authentication endpoints support account registration and login for the supported roles. Successful login returns authentication information used by the frontend for protected requests.

Protected requests use:

```http
Authorization: Bearer <JWT_TOKEN>
```

## Student operations
The student interface uses API operations for:
- Viewing and updating the student profile
- Uploading a PDF resume
- Listing available opportunities
- Applying to an opportunity
- Listing the student's applications
- Creating a payment order for an eligible accepted internship
- Verifying a Razorpay payment

## Recruiter operations
The recruiter interface uses API operations for:
- Creating and managing the recruiter's own opportunities
- Listing applicants for a recruiter's opportunity
- Viewing applicant profile and resume information
- Updating application status

Known route pattern from the implementation:

```http
GET /api/jobs/<job_id>/applicants
```

This route is protected for recruiters and should return applicants only for an opportunity owned by the logged-in recruiter. If the deployed API uses a different blueprint prefix, update this path.

## Administrator operations
The administrator interface uses protected operations for:
- Listing and managing users
- Listing and moderating opportunities
- Reviewing applications
- Viewing payment records and payment summaries

Known route pattern from the implementation:

```http
GET /api/auth/admin/payments
```

This route is restricted to administrators and returns payment records and summary information.

## Payment operations

Known route patterns from the implementation:

```http
POST /api/payments/create-order
POST /api/payments/verify
```

Both are student-protected operations. The create-order operation checks that the application belongs to the student and is eligible for payment. The verify operation validates the Razorpay response on the server before updating the payment status.

## Common response behaviour

- `200` – Request completed successfully.
- `400` – Invalid or incomplete request data.
- `401` – Authentication is missing or invalid.
- `403` – The authenticated user does not have permission for the operation.
- `404` – Requested record was not found.
- `500` – Unexpected server-side error.

> This document intentionally avoids listing unverified request/response schemas. For exact payloads, inspect the current Flask route functions and frontend Axios calls.
