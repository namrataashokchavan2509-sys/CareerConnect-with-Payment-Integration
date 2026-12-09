# CareerConnect — API Documentation

Base URL during local development: `http://127.0.0.1:5000/api`

The backend uses JSON requests for typical API operations. Authenticated routes use JWT authorization. The exact endpoint inventory should be checked against the final Flask route definitions before submission.

## Confirmed authentication and administration routes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a student or recruiter account |
| POST | `/auth/login` | Authenticate an account and issue an access token |
| GET | `/auth/admin/users` | List platform users (administrator role) |
| PATCH | `/auth/admin/users/<user_id>/status` | Approve, suspend or reactivate an eligible account |
| DELETE | `/auth/admin/users/<user_id>` | Delete an account only when linked-record checks permit it |

## Authorization
- Public registration and login do not require a JWT.
- Protected routes require a valid access token.
- Role-protected routes check that the account exists, is approved and active, and has one of the roles allowed by that route.
- Administrator operations are restricted to administrator accounts.
- Recruiter access to applicant data is constrained by posting ownership.

## Request conventions
- JSON request body: `Content-Type: application/json`
- Authenticated request: `Authorization: Bearer <access_token>`
- Do not include a real access token in reports, screenshots or issue trackers.

## Status codes commonly used
- `200` — request completed successfully
- `201` — resource created (where implemented)
- `400` — invalid request data
- `401` — missing/invalid authentication or account not found
- `403` — authenticated account is not permitted or is not approved/active
- `404` — requested resource not found
- `409` — operation conflicts with existing linked records

## Complete endpoint inventory
Before submission, add the remaining student, recruiter, posting, application, profile and resume routes directly from the final route decorators in `backend/routes.py`. Do not guess endpoint paths or methods.
