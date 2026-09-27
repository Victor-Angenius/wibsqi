import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ServerSidebar from '../components/ServerSidebar';
import ChannelSidebar from '../components/ChannelSidebar';
import MainContent from '../components/MainContent';
import RightSidebar from '../components/RightSidebar';
import './Dashboard.css';

export default function Dashboard() {
  const { currentUser } = useAuth();

  // Redirect if not logged in
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to role-based dashboard
  if (currentUser.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (currentUser.role === 'guru') {
    return <Navigate to="/guru" replace />;
  }
  if (currentUser.role === 'siswa') {
    return <Navigate to="/siswa" replace />;
  }

  // Fallback
  return <Navigate to="/login" replace />;
}
