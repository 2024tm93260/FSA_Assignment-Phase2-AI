# School Equipment Lending Portal — Ready ZIP

This archive contains a full Node + React project with a Visual Studio Code workspace.

## Quick start

1. Extract the ZIP.
2. Open the folder in **Visual Studio Code**.
3. Open the workspace file: `school-equipment.code-workspace`.
4. Run Tasks → Run Task → **Run: Full stack** (will start server and client).
   - Or run manually:
     - `cd server && npm install && npm run seed`
     - `cd client && npm install`
     - `cd server && node index.js`
     - `cd client && npm run dev`
5. Frontend: http://localhost:5173
   Backend: http://localhost:4000

Notes:
- The server uses SQLite: `server/data.db` is created on first run (seed creates initial data).
- Overdue notifications are simulated via console log using a daily cron job. For testing change the cron schedule in server/index.js.
