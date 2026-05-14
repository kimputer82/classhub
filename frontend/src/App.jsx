import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';

// 페이지 컴포넌트
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import OmokLobby from './pages/OmokLobby';
import OmokGame from './pages/OmokGame';
import OmokResult from './pages/OmokResult';
import AdminPage from './pages/AdminPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    // 앱 시작 시 로컬 토큰으로 유저 정보 복구 시도
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <Routes>
        {/* 공개 라우트 */}
        <Route path="/" element={<Login />} />

        {/* 학생 전용 라우트 */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/omok/lobby"
          element={
            <ProtectedRoute>
              <OmokLobby />
            </ProtectedRoute>
          }
        />
        <Route
          path="/omok/game/:roomId"
          element={
            <ProtectedRoute>
              <OmokGame />
            </ProtectedRoute>
          }
        />
        <Route
          path="/omok/result"
          element={
            <ProtectedRoute>
              <OmokResult />
            </ProtectedRoute>
          }
        />

        {/* 관리자 전용 라우트 */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        {/* 잘못된 경로는 홈으로 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
