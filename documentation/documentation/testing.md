# Testing Checklist

Use this checklist after cloning or making changes. Record the actual result and date when performing the final project validation.

## Authentication and access control
- [ ] Student can register and log in.
- [ ] Recruiter can register and log in.
- [ ] Administrator can log in.
- [ ] Protected endpoints reject requests without a valid token.
- [ ] Role-restricted endpoints reject users with the wrong role.

## Student workflow
- [ ] Student profile can be viewed and updated.
- [ ] PDF resume upload accepts valid PDFs.
- [ ] Invalid file types and files exceeding the configured size limit are rejected.
- [ ] Student can browse open opportunities.
- [ ] Student can apply to an opportunity.
- [ ] Duplicate applications are prevented.
- [ ] Student can view application status.

## Recruiter workflow
- [ ] Recruiter can create and manage their own opportunities.
- [ ] Recruiter can view applicants for their own opportunities.
- [ ] Recruiter cannot view/manage another recruiter's applicants.
- [ ] Recruiter can update application status.
- [ ] Applicant payment information is displayed when returned by the API.

## Administrator workflow
- [ ] Administrator can view registered users.
- [ ] Administrator can approve or suspend accounts.
- [ ] Administrator can moderate opportunities.
- [ ] Administrator can review applications.
- [ ] Administrator can view payment records and payment summaries.

## Payment workflow (Razorpay test mode)
- [ ] Payment is available only for eligible accepted internships with a positive fee.
- [ ] Backend creates or reuses an order.
- [ ] Checkout cancellation does not mark the payment as paid.
- [ ] Invalid payment signatures are rejected.
- [ ] A successfully captured and verified payment is marked paid.
- [ ] Student, recruiter, and administrator views show the appropriate payment information.

## Build checks

Frontend:

```bash
npm run build
```

Backend syntax check (run from the backend directory):

```bash
python -m compileall .
```

Run any automated tests available in the repository and document the actual results. Do not report a test as passed unless it has been run against the final code version.
