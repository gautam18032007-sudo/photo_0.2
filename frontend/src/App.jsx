import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AppProvider } from "./context/AppContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Editor from "./pages/Editor.jsx";
import Home from "./pages/Home.jsx";

import NotificationBar from "./components/NotificationBar.jsx";
import ToastContainer from "./components/ToastContainer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AuraBackground from "./components/AuraBackground.jsx";

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>

          <AuraBackground />
          <div className="grain"></div>

          <NotificationBar />
          <ToastContainer />

          <Routes>

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/editor"
              element={
                <ProtectedRoute>
                  <Editor />
                </ProtectedRoute>
              }
            />

          </Routes>

        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}