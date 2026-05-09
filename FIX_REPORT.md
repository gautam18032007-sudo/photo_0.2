# Fixed Project Report

## Frontend fixes
- Installed frontend dependencies are required before running: `npm install --legacy-peer-deps`.
- Verified production build using `npm run build`.
- Fixed Dashboard project list parsing. Backend returns `{ total, projects }`, frontend now reads `res.data.projects` correctly.
- Added multipart headers in editor API service for image, video, audio and AI instruction endpoints.
- Existing `.env` points frontend to backend API: `VITE_API_URL=http://127.0.0.1:8000/api`.

## Backend fixes
- Fixed `/api/editor/save/{file_id}` crash: database path now stores `file_path` instead of undefined `output_path`.
- Added `/api/users` router to the main FastAPI app.
- Added explicit `bcrypt` dependency because `utils/security.py` imports `bcrypt` directly.
- Updated SQLAlchemy requirement to `>=2.0.36,<2.1` for newer Python compatibility.
- Added `requirements-lite.txt` for local development without heavy AI packages.
- Verified backend health, auth register/login, `/api/auth/me`, project create/list and file upload using FastAPI TestClient.

## Run commands

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-lite.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

Open frontend at: `http://localhost:5173`
Backend docs: `http://127.0.0.1:8000/docs`

## Notes
- `requirements.txt` still keeps the full advanced AI/media stack. Use it only if your Python version and system libraries support heavy packages like torch/TTS/rembg/opencv.
- For normal development and login/upload/project/API connection testing, use `requirements-lite.txt`.
