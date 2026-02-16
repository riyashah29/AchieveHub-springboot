import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requireTeacher = false }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requireTeacher && role !== 'TEACHER') {
    return <Navigate to="/student-dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
