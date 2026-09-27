import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, GraduationCap, Shield, Eye, EyeOff, UserPlus, ArrowLeft } from 'lucide-react';
import './Register.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    name: '',
    email: '',
    role: 'siswa',
    nis: '',
    nip: ''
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

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      setLoading(false);
      return;
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Prepare user data based on role
    const userData = {
      username: formData.username,
      password: formData.password,
      name: formData.name,
      email: formData.email,
      role: formData.role,
    };

    // Add role-specific fields
    if (formData.role === 'siswa' && formData.nis) {
      userData.nis = formData.nis;
    }
    if (formData.role === 'guru' && formData.nip) {
      userData.nip = formData.nip;
    }

    const result = register(userData);
    
    if (result.success) {
      alert('Pendaftaran berhasil! Silakan login.');
      navigate('/login');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleRoleChange = (role) => {
    setFormData({ ...formData, role });
  };

  return (
    <div className="register-container">
      <div className="register-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <div className="glass-panel register-card animate-fade-in">
        <div className="register-header">
          <Link to="/login" className="back-link">
            <ArrowLeft size={20} />
            <span>Kembali</span>
          </Link>

          <h1>Daftar Akun Baru</h1>
          <p>AI-Powered Educational Platform</p>
        </div>

        {/* Role Selection Tabs */}
        <div className="role-tabs">
          <button 
            type="button"
            className={`role-tab ${formData.role === 'siswa' ? 'active' : ''}`}
            onClick={() => handleRoleChange('siswa')}
          >
            <User size={18} />
            <span>Siswa</span>
          </button>
          <button 
            type="button"
            className={`role-tab ${formData.role === 'guru' ? 'active' : ''}`}
            onClick={() => handleRoleChange('guru')}
          >
            <GraduationCap size={18} />
            <span>Guru</span>
          </button>
        </div>

        {/* Register Form */}
        <form className="register-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="name">Nama Lengkap</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Masukkan nama lengkap"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="contoh@email.com"
              required
            />
          </div>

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
            />
          </div>

          {/* Role-specific fields */}
          {formData.role === 'siswa' && (
            <div className="form-group">
              <label htmlFor="nis">NIS (Nomor Induk Siswa)</label>
              <input
                type="text"
                id="nis"
                name="nis"
                value={formData.nis}
                onChange={handleChange}
                placeholder="Masukkan NIS"
                required
              />
            </div>
          )}

          {formData.role === 'guru' && (
            <div className="form-group">
              <label htmlFor="nip">NIP (Nomor Induk Pegawai)</label>
              <input
                type="text"
                id="nip"
                name="nip"
                value={formData.nip}
                onChange={handleChange}
                placeholder="Masukkan NIP"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimal 6 karakter"
                required
                minLength="6"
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

          <div className="form-group">
            <label htmlFor="confirmPassword">Konfirmasi Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Masukkan password lagi"
              required
            />
          </div>

          <button type="submit" className="register-submit-btn" disabled={loading}>
            {loading ? (
              <span className="loading-spinner"></span>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Daftar</span>
              </>
            )}
          </button>
        </form>

        <div className="register-footer">
          <p>Sudah punya akun? <Link to="/login" className="login-link">Login Sekarang</Link></p>
        </div>
      </div>
    </div>
  );
}
