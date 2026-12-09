# CareerConnect — Setup and Installation

## Project structure
- `backend/` — Flask API and database models
- `frontend/` — React + Vite user interface
- `Documentation/` — project report, setup notes, API notes and screenshots

## Prerequisites
- Python (use the version configured for the project)
- Node.js and npm
- Visual Studio Code or another code editor

## Backend setup (Windows PowerShell)
1. Open PowerShell in the `backend` directory.
2. Activate the project's virtual environment:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
3. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
4. Ensure the backend environment configuration exists locally. Do not publish secret values.
5. Start the API:
   ```powershell
   python app.py
   ```

The development API is configured to run at `http://127.0.0.1:5000` in the current project setup.

## Frontend setup
1. Open a second terminal in the `frontend` directory.
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Confirm the local frontend environment points to the API base URL:
   `VITE_API_URL=http://127.0.0.1:5000/api`
4. Start Vite:
   ```powershell
   npm run dev
   ```

The development frontend is configured to run at `http://localhost:5173`.

## Production build
From the frontend directory:
```powershell
npm run build
```

## Important notes
- Keep `.env`, secret keys, passwords, access tokens and database backups private.
- Never commit virtual environments, `node_modules`, build output, private resume uploads or real user data to a public repository.
- Use test accounts and sample data for demonstrations.
- Exact dependency versions should be taken from the committed dependency files.
