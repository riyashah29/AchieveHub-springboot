import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import ModernLandingPage from './components/ModernLandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ModernStudentDashboard from './components/ModernStudentDashboard';
import ModernTeacherDashboard from './components/ModernTeacherDashboard';
import DebugAuth from './pages/DebugAuth';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ModernLandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/debug" element={<DebugAuth />} />
        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute>
              <ModernStudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher-dashboard"
          element={
            <ProtectedRoute>
              <ModernTeacherDashboard />
            </ProtectedRoute>
          }
        />
        {/* Legacy route redirects */}
        <Route path="/student" element={<Navigate to="/student-dashboard" replace />} />
        <Route path="/teacher" element={<Navigate to="/teacher-dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
