import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/ui/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import EditorPage from "./pages/EditorPage";
import NotificationBar from "./components/ui/NotificationBar";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="animated-bg" />
        <div className="grain" />
        <NotificationBar />
        <Routes>
          <Route path="/" element={<><Navbar /><Home /></>} />
          <Route path="/login" element={<><Navbar /><Login /></>} />
          <Route path="/register" element={<><Navbar /><Register /></>} />
          <Route path="/dashboard" element={<><Navbar /><Dashboard /></>} />
          <Route path="/editor" element={<><Navbar /><EditorPage /></>} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
