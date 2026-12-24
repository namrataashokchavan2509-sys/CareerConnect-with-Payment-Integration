# Local Setup Guide

This guide describes a typical local development setup for CareerConnect. Adjust commands if your project uses different entry-point or package filenames.

## Prerequisites

- Python installed
- Node.js and npm installed
- Git
- A Razorpay test account and test API credentials (only if testing the payment flow)

## 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd CareerConnect-FullStack
```

## 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

**Windows Command Prompt**
```bat
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend directory. Use `.env.example` as a guide:

```env
FLASK_APP=app.py
FLASK_DEBUG=True
SECRET_KEY=replace_with_a_long_random_secret
JWT_SECRET_KEY=replace_with_a_long_random_secret
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

Only include variables actually read by your application. Never commit the real `.env` file.

Run the backend using the entry point configured in your project. For example:

```bash
python app.py
```

If your project uses Flask CLI or a different entry point, use that command instead.

## 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` if your Vite configuration expects an API URL:

```env
VITE_API_URL=http://127.0.0.1:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173`.

## 4. Payment testing

- Configure Razorpay **test** credentials in the backend `.env`.
- Ensure the backend reads the secret only on the server.
- The frontend may receive the public Key ID from the backend when creating a checkout order.
- Use Razorpay test mode only while developing.
- Verify that the backend validates the checkout signature and confirms the payment details before marking a payment as paid.

## Troubleshooting

- **Frontend cannot reach backend:** confirm the backend is running and `VITE_API_URL` matches the backend API prefix.
- **401 response:** sign in again and confirm the frontend sends the JWT in the `Authorization: Bearer <token>` header.
- **CORS error:** confirm the Flask CORS configuration allows the local Vite origin.
- **Payment configuration error:** check that the backend `.env` contains the correct test credentials and restart the backend after changing environment variables.
