import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import ProtectedRoute from "./components/ProtectedRoute";
import JobMatch from "./pages/JobMatch";
import ResumeHistory from "./pages/ResumeHistory";
import Applications from "./pages/Applications";
import ResumeBuilder from "./pages/ResumeBuilder";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/analyze" element={<ResumeAnalyzer />} />
            <Route path="/resume-builder" element ={<ResumeBuilder/>}/>
            <Route path="/matcher" element={<JobMatch />} />
            <Route path="/resume-history" element={<ResumeHistory />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;