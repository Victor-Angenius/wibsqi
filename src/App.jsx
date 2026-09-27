import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import Register from './pages/Register';
import Admin from './pages/Admin';
import Guru from './pages/Guru';
import Siswa from './pages/Siswa';
import Dashboard from './pages/Dashboard';
import AIPersonaSettings from './components/AIPersonaSettings';
import AIAvatar from './components/AIAvatar';

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname.startsWith('/login') || location.pathname.startsWith('/register') || location.pathname === '/';

  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/guru" element={<Guru />} />
        <Route path="/siswa" element={<Siswa />} />
        <Route path="/app" element={<Dashboard />} />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
      {!isAuthPage && (
        <>
          <AIPersonaSettings />
          <AIAvatar />
        </>
      )}
    </ErrorBoundary>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
