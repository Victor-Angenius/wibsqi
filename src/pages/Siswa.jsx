import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Check, X, Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import ServerSidebar from '../components/ServerSidebar';
import ChannelSidebar from '../components/ChannelSidebar';
import MainContent from '../components/MainContent';
import RightSidebar from '../components/RightSidebar';
import NotificationBanner from '../components/NotificationBanner';
import PhotoCropper from '../components/PhotoCropper';
import AvatarLightbox from '../components/AvatarLightbox';
import './Dashboard.css';
import './Siswa.css';

export default function Siswa() {
  const { currentUser, logout, updateUser } = useAuth();
  const { 
    setUserRole, 
    setActiveChannel, 
    joinableClasses, 
    joinClass, 
    aiAlerts, 
    localAnnouncements 
  } = useAppContext();
  
  const hasAlerts = aiAlerts.length > 0 || localAnnouncements.length > 0;
  const navigate = useNavigate();
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [cropImage, setCropImage] = useState(null);
  const [showLightbox, setShowLightbox] = useState(false);
  const [profileForm, setProfileForm] = useState({
    bio: '',
    hobbies: '',
    major: '',
    className: '',
    avatar: ''
  });

  const selectedClass = joinableClasses.find((cls) => String(cls.id) === selectedClassId);

  useEffect(() => {
    if (currentUser?.role === 'siswa') {
      setUserRole('siswa');
      setActiveChannel('classroom');
    }
  }, [currentUser, setActiveChannel, setUserRole]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        bio: currentUser.bio || '',
        hobbies: currentUser.hobbies || '',
        major: currentUser.major || '',
        className: currentUser.className || '',
        avatar: currentUser.avatar || ''
      });
    }
  }, [currentUser]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Ukuran gambar maksimal 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCropImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = (croppedImage) => {
    setProfileForm((prev) => ({ ...prev, avatar: croppedImage }));
    setCropImage(null);
  };

  const handleCropCancel = () => {
    setCropImage(null);
  };

  const handleRemoveAvatar = () => {
    setProfileForm((prev) => ({ ...prev, avatar: '' }));
  };

  if (!currentUser || currentUser.role !== 'siswa') {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleJoinClass = (e) => {
    e.preventDefault();
    if (!selectedClassId) return;

    const result = joinClass(selectedClassId);
    if (!result.success) return;

    setSelectedClassId('');
    setShowAddClassModal(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUser(currentUser.id, profileForm);
    setShowProfileModal(false);
  };

  return (
    <div className="siswa-page" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <NotificationBanner />
      <div className="dashboard-layout siswa-layout" style={{ flex: 1, height: 'auto', minHeight: 0 }}>
        <ServerSidebar onAddClass={() => setShowAddClassModal(true)} />
        <ChannelSidebar
          currentUser={currentUser}
          onEditProfile={() => setShowProfileModal(true)}
          onLogout={handleLogout}
          userRole="siswa"
        />
        <MainContent />
        <RightSidebar />
      </div>

      {showAddClassModal && (
        <div className="siswa-modal-overlay" onClick={() => setShowAddClassModal(false)}>
          <div className="siswa-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="siswa-modal-header">
              <div>
                <h2>Gabung Kelas</h2>
                <p>Pilih kelas yang sudah dibuat guru. Setelah join, kelas akan langsung muncul di panel kiri.</p>
              </div>
              <button
                className="siswa-close-modal"
                type="button"
                onClick={() => setShowAddClassModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {joinableClasses.length === 0 ? (
              <div className="siswa-modal-form">
                <div className="siswa-empty-state">
                  <h3>Belum ada kelas untuk di-join</h3>
                  <p>Saat guru membuat kelas baru, kelas tersebut akan muncul di sini dan bisa langsung kamu gabung.</p>
                </div>
                <div className="siswa-modal-actions">
                  <button
                    type="button"
                    className="siswa-cancel-btn"
                    onClick={() => setShowAddClassModal(false)}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <form className="siswa-modal-form" onSubmit={handleJoinClass}>
                <div className="siswa-form-group">
                  <label>Pilih Kelas</label>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    required
                  >
                    <option value="">Pilih kelas dari guru</option>
                    {joinableClasses.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} - {cls.guruName || 'Belum ditentukan'}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedClass && (
                  <div className="siswa-class-preview">
                    <h3>{selectedClass.name}</h3>
                    <p>{selectedClass.description || 'Belum ada deskripsi kelas'}</p>
                    <span>Guru: {selectedClass.guruName || 'Belum ditentukan'}</span>
                  </div>
                )}

                <div className="siswa-modal-actions">
                  <button
                    type="button"
                    className="siswa-cancel-btn"
                    onClick={() => setShowAddClassModal(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="siswa-submit-btn">
                    <Check size={18} />
                    <span>Gabung</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {showProfileModal && (
        <div className="siswa-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="siswa-modal-content siswa-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="siswa-modal-header">
              <div>
                <h2>Profil Siswa</h2>
                <p>Profil ini akan terlihat oleh teman sekelas dan guru di panel peserta kelas.</p>
              </div>
              <button
                className="siswa-close-modal"
                type="button"
                onClick={() => setShowProfileModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form className="siswa-modal-form" onSubmit={handleSaveProfile}>
              <div className="siswa-form-group">
                <label>Foto Profil</label>
                <div className="avatar-upload-section">
                  <div className="avatar-preview-wrapper">
                    {profileForm.avatar ? (
                      <div className="avatar-preview-container has-image" onClick={() => setShowLightbox(true)}>
                        <img src={profileForm.avatar} alt="Avatar preview" className="avatar-preview-img" />
                        <div className="avatar-preview-overlay">
                          <label className="avatar-change-label" onClick={(e) => e.stopPropagation()}>
                            <Camera size={18} />
                            <span>Ganti</span>
                            <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="avatar-preview-container placeholder">
                        <div className="avatar-placeholder-inner">
                          <div className="avatar-placeholder-icon">
                            <Camera size={32} />
                          </div>
                          <span className="avatar-placeholder-text">Tap untuk unggah foto</span>
                          <span className="avatar-placeholder-hint">JPG, PNG • Maks 2MB</span>
                        </div>
                        <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
                      </label>
                    )}
                  </div>
                  {profileForm.avatar && (
                    <button type="button" className="avatar-remove-btn" onClick={handleRemoveAvatar} title="Hapus foto">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="siswa-form-group">
                <label>Deskripsi Diri</label>
                <textarea
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Ceritakan sedikit tentang dirimu"
                />
              </div>

              <div className="siswa-form-grid">
                <div className="siswa-form-group">
                  <label>Hobi</label>
                  <input
                    type="text"
                    value={profileForm.hobbies}
                    onChange={(e) => setProfileForm({ ...profileForm, hobbies: e.target.value })}
                    placeholder="Contoh: futsal, musik, coding"
                  />
                </div>
                <div className="siswa-form-group">
                  <label>Jurusan</label>
                  <input
                    type="text"
                    value={profileForm.major}
                    onChange={(e) => setProfileForm({ ...profileForm, major: e.target.value })}
                    placeholder="Contoh: RPL"
                  />
                </div>
              </div>

              <div className="siswa-form-group">
                <label>Kelas</label>
                <input
                  type="text"
                  value={profileForm.className}
                  onChange={(e) => setProfileForm({ ...profileForm, className: e.target.value })}
                  placeholder="Contoh: XI RPL 1"
                />
              </div>

              <div className="siswa-modal-actions">
                <button
                  type="button"
                  className="siswa-cancel-btn"
                  onClick={() => setShowProfileModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="siswa-submit-btn">
                  <Check size={18} />
                  <span>Simpan Profil</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cropImage && (
        <PhotoCropper
          imageSrc={cropImage}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}

      {showLightbox && profileForm.avatar && (
        <AvatarLightbox
          imageSrc={profileForm.avatar}
          onClose={() => setShowLightbox(false)}
          altText="Foto Profil"
        />
      )}
    </div>
  );
}

