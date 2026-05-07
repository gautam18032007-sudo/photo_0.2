# AI Photo Editor - Full Stack Application

A professional image editing application built with FastAPI backend and React frontend, featuring drag & drop upload, advanced editing tools, and cloud AI support.

## Project Structure

```
.
├── backend/              # FastAPI backend application
├── frontend/             # React frontend application
├── ai_models/            # AI model services (image, video, audio)
├── .gitignore           # Git ignore rules
└── README.md            # This file
```

## Features

### Core Editor Features
- ✅ Drag & Drop Upload
- ✅ Image Cropping with Zoom/Rotate
- ✅ Full Canvas Editor (Fabric.js)
- ✅ Text Tools (add, style, format)
- ✅ Filters (brightness, contrast, blur, grayscale, saturation)
- ✅ Drawing Tools (pencil, brush, eraser, shapes)
- ✅ Layers Panel (ordering, visibility)
- ✅ Export (PNG, JPG)

### Backend Features
- FastAPI REST APIs
- PostgreSQL Database
- JWT Authentication
- Image Processing
- Cloud Storage Support
- Task Queue (Celery)

### Frontend Features
- React with Vite
- Modern Component Architecture
- Context API State Management
- Real-time Preview
- Responsive Design

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 16+
- PostgreSQL 12+

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or on Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

Backend runs on `http://localhost:8000`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## API Documentation

Access API docs at `http://localhost:8000/docs` when backend is running.

### Core Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/upload/image` - Upload image
- `POST /api/editor/save` - Save edited image
- `GET /api/editor/process` - Process image

## Architecture

### Editor Flow
```
User Uploads Image
    ↓
Crop/Resize
    ↓
Open Full Editor
    ↓
Apply Tools (Text, Filters, Draw)
    ↓
Manage Layers
    ↓
Download Final Image
```

### Technology Stack

**Backend:**
- FastAPI
- SQLAlchemy
- PostgreSQL
- Celery
- Pillow

**Frontend:**
- React 18
- Vite
- Fabric.js (Canvas editing)
- react-easy-crop (Image cropping)

## Development

### Running Tests
```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

### Environment Variables

Create `.env` files in backend and frontend directories:

**backend/.env**
```
DATABASE_URL=postgresql://user:password@localhost:5432/ai_editor
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key
ENVIRONMENT=development
```

**frontend/.env**
```
VITE_API_URL=http://localhost:8000
```

## Cloud Deployment

### Using Cursor AI
1. Open project in [Cursor IDE](https://cursor.sh)
2. Select full project (Ctrl+A)
3. Press Ctrl+K to open command palette
4. Paste this prompt:

```
Refactor this full-stack React + FastAPI image editor project. 
Add drag and drop upload, crop tool, Fabric.js editor, filters, 
text tools, drawing tools, layers panel, export system, proper API 
integration, PostgreSQL support, clean folder structure, and 
production-ready architecture.
```

### Azure Deployment
- Container App or App Service for backend
- Static Web App or Container App for frontend
- Azure Database for PostgreSQL
- Azure Storage for uploads

## Security

- JWT token-based authentication
- Input validation on all endpoints
- CORS properly configured
- Secure file upload handling
- SQL injection prevention via ORM

## Performance

- Image optimization on upload
- Client-side caching
- Lazy loading of components
- Efficient canvas rendering
- Database indexing

## Contributing

1. Create feature branch: `git checkout -b feature/feature-name`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/feature-name`
4. Create Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ for professional image editing**
