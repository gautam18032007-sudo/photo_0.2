# AI Editor Frontend - Complete Setup Guide

A modern, AI-powered creative suite for editing images, videos, and audio files. Built with React, featuring a professional dark theme and smooth animations.

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ 
- npm or yarn
- Backend API running on `http://localhost:8000`

### Installation

```bash
# Install dependencies
npm install

# Create .env file (already provided)
# Verify REACT_APP_API=http://localhost:8000

# Start development server
npm start
```

The app will open at `http://localhost:3000`

## 📋 Features Implemented

### ✅ Authentication
- User registration with email and password
- Secure login system
- Protected routes (Dashboard and Editor)
- Logout functionality
- Token-based authentication with axios interceptors

### ✅ File Management
- Upload files via drag & drop or click
- Support for images (JPG, PNG, WEBP, GIF)
- Support for videos (MP4, MPEG, MOV, AVI)
- Support for audio (MP3, WAV, OGG, WebM)
- File validation (type and size limits)
- Maximum file size: 100MB

### ✅ File Preview
- Image preview with full display
- Video player with controls
- Audio player with controls
- Easy file removal

### ✅ Editor Layout
- **Left Sidebar** - Layer management and tools
- **Center Canvas** - Media preview and editing area
- **Right Properties** - Settings and actions
- **Bottom Timeline** - For video/audio timeline (prepared)

### ✅ Image Editing Tools
- Brightness adjustment (0-200%)
- Contrast adjustment (0-200%)
- Blur effect (0-20px)
- Real-time preview

### ✅ User Interface
- Modern dark theme with glassmorphic elements
- Smooth animations and transitions
- Responsive design (mobile, tablet, desktop)
- Professional color scheme
- Intuitive navigation

## 📁 Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── pages/
│   │   ├── Home.js          # Landing page
│   │   ├── Dashboard.js     # Project management
│   │   ├── Editor.js        # Main editor
│   │   ├── Login.js         # Login form
│   │   └── Register.js      # Registration form
│   ├── components/
│   │   ├── Navbar.js        # Navigation bar
│   │   ├── NotificationBar.js
│   │   ├── UploadBox.js     # File upload
│   │   ├── FilePreview.js   # Media preview
│   │   ├── LoadingSpinner.js
│   │   └── ProtectedRoute.js
│   ├── services/
│   │   ├── api.js           # Axios instance
│   │   ├── authService.js   # Auth API calls
│   │   ├── editorService.js # Editor API calls
│   │   ├── uploadService.js # Upload API calls
│   │   └── ...
│   ├── hooks/
│   │   ├── useAuth.js       # Auth hook
│   │   ├── useUpload.js     # Upload hook
│   │   └── useEditor.js     # Editor hook
│   ├── context/
│   │   └── AppContext.js    # Global state
│   ├── styles/
│   │   ├── global.css       # Global styles
│   │   ├── auth.css         # Auth pages
│   │   ├── editor.css       # Editor layout
│   │   ├── dashboard.css    # Dashboard
│   │   ├── home.css         # Home page
│   │   ├── navbar.css       # Navigation
│   │   ├── upload.css       # Upload component
│   │   └── preview.css      # Preview component
│   ├── App.js               # Main app with routing
│   ├── index.js             # React entry point
│   └── .env                 # Environment variables
└── package.json
```

## 🎨 Design System

### Color Palette
- **Primary (Jade)**: `#3bd087` - Main action color
- **Secondary (Sky)**: `#38c4ff` - Accent color
- **Danger (Coral)**: `#ff5c38` - Error/warning color
- **Dark Background**: `#0f0f1e` - Main background
- **Surface**: `#141423` - Card/component background

### Typography
- Font Family: Inter, system fonts
- Heading: 700-800 font weight
- Body: 400 font weight

### Components
All components use CSS classes with responsive design:
- Buttons: `.btn`, `.btn-primary`, `.btn-secondary`
- Panels: `.editor-sidebar`, `.editor-properties`
- Forms: `.form-input`, `.form-group`

## 🔐 Authentication Flow

```
1. User visits home page
2. User clicks "Start Free" → Register page
3. User creates account → Redirected to Login
4. User logs in → Token stored in localStorage
5. User redirected to Dashboard
6. Protected routes check authentication via ProtectedRoute
7. Unauthorized access → Redirected to Login
```

## 📝 Environment Variables

Create a `.env` file in the frontend folder:

```env
# API Configuration
REACT_APP_API=http://localhost:8000

# File Upload Settings
REACT_APP_UPLOAD_LIMIT=104857600
REACT_APP_MAX_FILE_SIZE=104857600

# Allowed File Types
REACT_APP_ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/webp,image/gif
REACT_APP_ALLOWED_VIDEO_TYPES=video/mp4,video/mpeg,video/quicktime,video/x-msvideo
REACT_APP_ALLOWED_AUDIO_TYPES=audio/mpeg,audio/wav,audio/ogg,audio/webm
```

## 🔄 State Management

Uses React Context API via `AppContext.js`:

```javascript
const {
  // Auth
  user, token, login, logout,
  
  // Editor
  currentFile, setCurrentFile,
  editorMode, setEditorMode,
  layers, setLayers,
  
  // UI
  addNotification,
  globalError, setGlobalError,
  
  // History
  addToHistory, undo, redo
} = useApp();
```

## 🎯 API Integration Points

### Login/Register
```javascript
POST /auth/login
POST /auth/register
GET /auth/me
```

### Projects
```javascript
GET /projects
POST /projects
GET /projects/:id
```

### File Upload
```javascript
POST /upload
```

### Processing
```javascript
POST /process
GET /tasks/:id
```

## 🧪 Testing

### Manual Testing Checklist

1. **Authentication**
   - [ ] Can register new account
   - [ ] Can login with credentials
   - [ ] Token persists on page refresh
   - [ ] Logout clears token
   - [ ] Protected routes redirect to login

2. **File Upload**
   - [ ] Can upload image files
   - [ ] Can upload video files
   - [ ] Can upload audio files
   - [ ] Drag & drop works
   - [ ] File validation works
   - [ ] Error messages display

3. **Editor**
   - [ ] File preview displays correctly
   - [ ] Image tools update preview
   - [ ] Layer list shows files
   - [ ] Mode toggle works
   - [ ] Download button works

4. **UI/UX**
   - [ ] Responsive on mobile
   - [ ] Animations smooth
   - [ ] Notifications appear
   - [ ] Dark theme applies
   - [ ] All fonts load correctly

## 🐛 Common Issues & Solutions

### Issue: "API is undefined"
**Solution**: Check `.env` file has `REACT_APP_API=http://localhost:8000`

### Issue: "Cannot POST /auth/login"
**Solution**: Ensure backend is running on port 8000

### Issue: "Token not persisting"
**Solution**: Check browser's localStorage, verify token in AppContext

### Issue: "Upload fails"
**Solution**: Check file size < 100MB, correct file type

### Issue: "Styles not loading"
**Solution**: Verify CSS files in `src/styles/` are imported in components

## 📱 Responsive Design

The app is fully responsive:
- **Desktop** (1200px+): Full 3-column layout
- **Tablet** (768px-1199px): Collapsed sidebar
- **Mobile** (<768px): Single column, stacked layout

Test with browser DevTools: `F12` → Toggle Device Toolbar

## 🚀 Production Build

```bash
# Create optimized production build
npm run build

# Test production build locally
npm install -g serve
serve -s build
```

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [React Router v6](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)
- [CSS Variables Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)

## 💡 Tips

1. **Hot Reload**: Changes to files auto-refresh in browser
2. **DevTools**: Install React DevTools browser extension for debugging
3. **Network Tab**: Check API calls in browser DevTools → Network
4. **Console**: Check for errors/warnings in browser console

## 📞 Support

For issues or questions:
1. Check the browser console for errors
2. Verify backend is running
3. Check `.env` configuration
4. Review the implementation summary in `/memories/session/frontend_implementation.md`

---

**Version**: 1.0.0  
**Last Updated**: May 2024  
**Status**: Production Ready
