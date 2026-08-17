import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/StudentDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import GamesHub from './pages/games/GamesHub';
import RecyclingGame from './pages/games/RecyclingGame';
import ClimateTrivia from './pages/games/ClimateTrivia';
import EcoCityGame from './pages/games/EcoCityGame';
import TreeClickerGame from './pages/games/TreeClickerGame';
import StudentQuiz from './pages/student/StudentQuiz';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student routes */}
          <Route path="/student-dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/quiz/:quizId" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentQuiz /></ProtectedRoute>} />

          {/* Game routes (student only) */}
          <Route path="/games" element={<ProtectedRoute allowedRoles={['STUDENT']}><GamesHub /></ProtectedRoute>} />
          <Route path="/games/recycling" element={<ProtectedRoute allowedRoles={['STUDENT']}><RecyclingGame /></ProtectedRoute>} />
          <Route path="/games/trivia" element={<ProtectedRoute allowedRoles={['STUDENT']}><ClimateTrivia /></ProtectedRoute>} />
          <Route path="/games/city" element={<ProtectedRoute allowedRoles={['STUDENT']}><EcoCityGame /></ProtectedRoute>} />
          <Route path="/games/tree-clicker" element={<ProtectedRoute allowedRoles={['STUDENT']}><TreeClickerGame /></ProtectedRoute>} />

          {/* Teacher routes */}
          <Route path="/teacher-dashboard" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherDashboard /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

