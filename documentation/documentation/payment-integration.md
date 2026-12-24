# Razorpay Payment Integration

## Purpose

Razorpay Checkout is integrated to support programme-fee payments for eligible internship applications.

## Eligibility

The backend checks that:
- The logged-in account has the student role.
- The application belongs to that student.
- The application has been accepted.
- The opportunity is an internship.
- The programme fee is greater than zero.

## Payment lifecycle

| Situation | Stored/displayed state |
|---|---|
| Student has not started checkout | Not Initiated (derived by the UI when no payment record exists) |
| Order created; checkout cancelled or payment not completed | Pending |
| Payment response successfully verified by backend | Paid |

A pending record means an order/payment record exists but successful verification has not been completed. It should not be treated as proof that money was received.

## Verification

The backend verifies the Razorpay signature and checks the payment details, including the associated order, captured state, and amount/currency, before marking the payment as paid.

The frontend must not independently decide that a payment succeeded. The server-side verification result is authoritative.

## Credentials and repository safety

Store credentials in a backend environment file that is excluded from Git:

```env
RAZORPAY_KEY_ID=your_test_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

- Never commit the real `.env` file.
- Never put the Key Secret in frontend code.
- A Razorpay Key ID is a public identifier; the Key Secret is confidential.
- Commit a `.env.example` file with placeholder values only.
- If a secret has ever been pushed to a public repository, rotate/revoke it in the Razorpay Dashboard. Deleting the file in a later commit does not remove the secret from Git history.

## Development and production

The project has been tested using Razorpay test-mode credentials. Test-mode success does not mean the integration is ready to accept real payments. Production use requires a separate security and deployment review, production credentials, HTTPS, appropriate domain configuration, robust error handling, and review of webhook/reconciliation requirements.
