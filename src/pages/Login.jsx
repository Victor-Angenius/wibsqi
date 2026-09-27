import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, User, GraduationCap, Shield, Eye, EyeOff, LogIn } from 'lucide-react';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const getRoleRoute = (role) => {
    if (role === 'admin') return '/admin';
    if (role === 'guru') return '/guru';
    return '/siswa';
  };
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'siswa'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const result = login(formData.username, formData.password);
    
    if (result.success) {
      navigate(getRoleRoute(result.user.role), { replace: true });
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleQuickLogin = (role) => {
    setFormData({ ...formData, role });
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <div className="glass-panel login-card animate-fade-in">
        <div className="login-header">
          <div className="logo-container">
            <Bot size={48} color="#00C6FF" className="animate-pulse-ai" />
          </div>
          <h1>Welcome to Wibsqi</h1>
          <p>AI-Powered Educational Platform</p>
        </div>

        {/* Role Selection Tabs */}
        <div className="role-tabs">
          <button 
            type="button"
            className={`role-tab ${formData.role === 'siswa' ? 'active' : ''}`}
            onClick={() => handleQuickLogin('siswa')}
          >
            <User size={18} />
            <span>Siswa</span>
          </button>
          <button 
            type="button"
            className={`role-tab ${formData.role === 'guru' ? 'active' : ''}`}
            onClick={() => handleQuickLogin('guru')}
          >
            <GraduationCap size={18} />
            <span>Guru</span>
          </button>
          <button 
            type="button"
            className={`role-tab ${formData.role === 'admin' ? 'active' : ''}`}
            onClick={() => handleQuickLogin('admin')}
          >
            <Shield size={18} />
            <span>Admin</span>
          </button>
        </div>

        {/* Login Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Masukkan username"
              required
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Masukkan password"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? (
              <span className="loading-spinner"></span>
            ) : (
              <>
                <LogIn size={18} />
                <span>Masuk</span>
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>Belum punya akun? <Link to="/register" className="register-link">Daftar Sekarang</Link></p>
        </div>

        {/* Demo Accounts Info */}
        <div className="demo-accounts">
          <div className="demo-header">
            <h4>Akun Demo:</h4>
            <button 
              type="button" 
              className="reset-data-btn"
              onClick={() => {
                if (window.confirm('Hapus semua data testing (localStorage) dan reset aplikasi?')) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
            >
              Reset Data
            </button>
          </div>
          <div className="demo-list">
            <div className="demo-item">
              <span className="demo-role">Admin:</span>
              <code>admin / admin123</code>
            </div>
            <div className="demo-item">
              <span className="demo-role">Guru:</span>
              <code>guru1 / guru123</code>
            </div>
            <div className="demo-item">
              <span className="demo-role">Siswa:</span>
              <code>siswa1 / siswa123</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
