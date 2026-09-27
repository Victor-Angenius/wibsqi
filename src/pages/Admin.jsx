import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import {
  Shield, Users, UserPlus, Edit, Trash2,
  LogOut, Search, X, Check, BookOpen
} from 'lucide-react';
import './Admin.css';

export default function Admin() {
  const { currentUser, users, addUser, deleteUser, updateUser, logout } = useAuth();
  const { classes, addClass, deleteClass, setUserRole } = useAppContext();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('users');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    role: 'siswa',
    nis: '',
    nip: ''
  });
  const [classFormData, setClassFormData] = useState({
    name: '',
    description: '',
    guruId: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      setUserRole('admin');
    }
  }, [currentUser, setUserRole]);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
    });
  }, [filterRole, searchTerm, users]);

  const filteredClasses = useMemo(() => {
    return classes.filter(cls =>
      cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cls.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cls.guruName || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [classes, searchTerm]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!editingUser && formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    const userData = {
      username: formData.username,
      password: formData.password,
      name: formData.name,
      email: formData.email,
      role: formData.role,
    };

    if (formData.role === 'siswa' && formData.nis) {
      userData.nis = formData.nis;
    }
    if (formData.role === 'guru' && formData.nip) {
      userData.nip = formData.nip;
    }

    let result;
    if (editingUser) {
      const updateData = { ...userData };
      if (!formData.password) {
        delete updateData.password;
      } else if (formData.password.length < 6) {
        setError('Password minimal 6 karakter');
        return;
      }
      result = updateUser(editingUser.id, updateData);
    } else {
      result = addUser(userData);
    }

    if (result.success) {
      closeModal();
    } else {
      setError(result.message);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      name: user.name,
      email: user.email,
      role: user.role,
      nis: user.nis || '',
      nip: user.nip || ''
    });
    setShowAddModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      deleteUser(id);
    }
  };

  const handleAddClass = (e) => {
    e.preventDefault();
    setError('');
    if (!classFormData.name || !classFormData.guruId) {
      setError('Nama kelas dan guru wajib diisi');
      return;
    }

    const guru = users.find(u => u.id === parseInt(classFormData.guruId, 10));
    addClass({
      name: classFormData.name,
      description: classFormData.description,
      guruId: classFormData.guruId,
      guruName: guru ? guru.name : 'Belum ditentukan'
    });

    setShowAddClassModal(false);
    setClassFormData({ name: '', description: '', guruId: '' });
  };

  const handleDeleteClass = (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus kelas ini?')) {
      deleteClass(id);
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingUser(null);
    setFormData({
      username: '',
      password: '',
      name: '',
      email: '',
      role: 'siswa',
      nis: '',
      nip: ''
    });
    setError('');
  };

  const getRoleBadge = (role) => {
    const badges = {
      admin: { class: 'badge-admin', label: 'Admin' },
      guru: { class: 'badge-guru', label: 'Guru' },
      siswa: { class: 'badge-siswa', label: 'Siswa' }
    };
    return badges[role] || badges.siswa;
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return <Navigate to="/login" />;
  }

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <Shield size={28} color="#00C6FF" />
          <h2>Wibsqi Admin</h2>
        </div>

        <nav className="sidebar-nav">
          <a href="#" className={`nav-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <Users size={20} />
            <span>Kelola User</span>
          </a>
          <a href="#" className={`nav-item ${activeTab === 'classes' ? 'active' : ''}`} onClick={() => setActiveTab('classes')}>
            <BookOpen size={20} />
            <span>Kelola Kelas</span>
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar-wrapper">
              <div className="user-avatar">
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="user-avatar-img" />
                ) : (
                  currentUser.name[0]
                )}
              </div>
              <div className="user-avatar-ring" />
            </div>
            <div className="user-details">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-role">Administrator</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>{activeTab === 'users' ? 'Kelola User' : 'Kelola Kelas'}</h1>
          {activeTab === 'users' ? (
            <button className="add-user-btn" onClick={() => setShowAddModal(true)}>
              <UserPlus size={18} />
              <span>Tambah User</span>
            </button>
          ) : (
            <button className="add-user-btn" onClick={() => setShowAddClassModal(true)}>
              <BookOpen size={18} />
              <span>Tambah Kelas</span>
            </button>
          )}
        </header>

        <div className="admin-filters">
          {activeTab === 'users' ? (
            <>
              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Cari user..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="filter-dropdown">
                <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                  <option value="all">Semua Role</option>
                  <option value="admin">Admin</option>
                  <option value="guru">Guru</option>
                  <option value="siswa">Siswa</option>
                </select>
              </div>
            </>
          ) : (
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Cari kelas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
        </div>

        {activeTab === 'users' ? (
          <>
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>ID</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="empty-message">Tidak ada user ditemukan</td>
                    </tr>
                  ) : (
                    filteredUsers.map((user, index) => {
                      const badge = getRoleBadge(user.role);
                      return (
                        <tr key={user.id}>
                          <td>{index + 1}</td>
                          <td>{user.name}</td>
                          <td>{user.username}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`role-badge ${badge.class}`}>
                              {badge.label}
                            </span>
                          </td>
                          <td>{user.nis || user.nip || '-'}</td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="action-btn edit-btn"
                                onClick={() => handleEdit(user)}
                                title="Edit"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                className="action-btn delete-btn"
                                onClick={() => handleDelete(user.id)}
                                title="Hapus"
                                disabled={user.id === currentUser.id}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="admin-stats">
              <div className="stat-card">
                <span className="stat-number">{users.filter(u => u.role === 'admin').length}</span>
                <span className="stat-label">Admin</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{users.filter(u => u.role === 'guru').length}</span>
                <span className="stat-label">Guru</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{users.filter(u => u.role === 'siswa').length}</span>
                <span className="stat-label">Siswa</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{users.length}</span>
                <span className="stat-label">Total User</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama Kelas</th>
                    <th>Deskripsi</th>
                    <th>Wali Kelas</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClasses.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-message">Tidak ada kelas ditemukan</td>
                    </tr>
                  ) : (
                    filteredClasses.map((cls, index) => (
                      <tr key={cls.id}>
                        <td>{index + 1}</td>
                        <td>{cls.name}</td>
                        <td>{cls.description || '-'}</td>
                        <td>{cls.guruName || 'Belum ditentukan'}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="action-btn delete-btn"
                              onClick={() => handleDeleteClass(cls.id)}
                              title="Hapus"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="admin-stats">
              <div className="stat-card">
                <span className="stat-number">{classes.length}</span>
                <span className="stat-label">Total Kelas</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{users.filter(u => u.role === 'guru').length}</span>
                <span className="stat-label">Guru Tersedia</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{users.filter(u => u.role === 'siswa').length}</span>
                <span className="stat-label">Siswa Terhubung</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{classes.filter(cls => cls.guruId).length}</span>
                <span className="stat-label">Kelas Aktif</span>
              </div>
            </div>
          </>
        )}
      </main>

      {showAddModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Tambah User Baru'}</h2>
              <button className="close-modal" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}

              <div className="form-group">
                <label>Nama Lengkap</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="contoh@email.com"
                  required
                />
              </div>

              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Masukkan username"
                  required
                  disabled={editingUser}
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select name="role" value={formData.role} onChange={handleInputChange}>
                  <option value="siswa">Siswa</option>
                  <option value="guru">Guru</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {formData.role === 'siswa' && (
                <div className="form-group">
                  <label>NIS</label>
                  <input
                    type="text"
                    name="nis"
                    value={formData.nis}
                    onChange={handleInputChange}
                    placeholder="Masukkan NIS"
                  />
                </div>
              )}

              {formData.role === 'guru' && (
                <div className="form-group">
                  <label>NIP</label>
                  <input
                    type="text"
                    name="nip"
                    value={formData.nip}
                    onChange={handleInputChange}
                    placeholder="Masukkan NIP"
                  />
                </div>
              )}

              <div className="form-group">
                <label>
                  Password {editingUser && <span className="optional-label">(kosongkan jika tidak diubah)</span>}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder={editingUser ? 'Minimal 6 karakter' : 'Masukkan password'}
                  required={!editingUser}
                  minLength={6}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={closeModal}>
                  Batal
                </button>
                <button type="submit" className="submit-btn">
                  <Check size={18} />
                  <span>{editingUser ? 'Simpan' : 'Tambah'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddClassModal && (
        <div className="modal-overlay" onClick={() => setShowAddClassModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Tambah Kelas Baru</h2>
              <button className="close-modal" onClick={() => setShowAddClassModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleAddClass}>
              {error && <div className="error-message">{error}</div>}

              <div className="form-group">
                <label>Nama Kelas</label>
                <input
                  type="text"
                  name="name"
                  value={classFormData.name}
                  onChange={(e) => setClassFormData({ ...classFormData, name: e.target.value })}
                  placeholder="Contoh: Matematika"
                  required
                />
              </div>

              <div className="form-group">
                <label>Deskripsi</label>
                <input
                  type="text"
                  name="description"
                  value={classFormData.description}
                  onChange={(e) => setClassFormData({ ...classFormData, description: e.target.value })}
                  placeholder="Deskripsi kelas"
                />
              </div>

              <div className="form-group">
                <label>Wali Kelas (Guru)</label>
                <select
                  name="guruId"
                  value={classFormData.guruId}
                  onChange={(e) => setClassFormData({ ...classFormData, guruId: e.target.value })}
                  required
                >
                  <option value="">Pilih Guru</option>
                  {users.filter(u => u.role === 'guru').map(guru => (
                    <option key={guru.id} value={guru.id}>{guru.name}</option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddClassModal(false)}>
                  Batal
                </button>
                <button type="submit" className="submit-btn">
                  <Check size={18} />
                  <span>Tambah</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

