import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Check, Plus, X, Camera, Trash2 } from 'lucide-react';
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
import './Guru.css';

const emptyAvailabilityForm = { day: 'Senin', startTime: '', endTime: '' };

export default function Guru() {
  const { currentUser, logout, updateUser } = useAuth();
  const { 
    setUserRole, 
    addClass, 
    aiAlerts, 
    localAnnouncements 
  } = useAppContext();
  
  const hasAlerts = aiAlerts.length > 0 || localAnnouncements.length > 0;
  const navigate = useNavigate();
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [classForm, setClassForm] = useState({ name: '', description: '' });
  const [cropImage, setCropImage] = useState(null);
  const [showLightbox, setShowLightbox] = useState(false);
  const [profileForm, setProfileForm] = useState({
    bio: '',
    subject: '',
    availabilityNote: '',
    availability: [],
    avatar: ''
  });
  const [availabilityForm, setAvailabilityForm] = useState(emptyAvailabilityForm);

  useEffect(() => {
    if (currentUser?.role === 'guru') {
      setUserRole('guru');
    }
  }, [currentUser, setUserRole]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        bio: currentUser.bio || '',
        subject: currentUser.subject || '',
        availabilityNote: currentUser.availabilityNote || '',
        availability: currentUser.availability || [],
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

  if (!currentUser || currentUser.role !== 'guru') {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAddClass = (e) => {
    e.preventDefault();
    if (!classForm.name.trim()) return;

    addClass({
      name: classForm.name,
      description: classForm.description,
      guruId: currentUser.id,
      guruName: currentUser.name
    });
    setClassForm({ name: '', description: '' });
    setShowAddClassModal(false);
  };

  const handleAddAvailability = () => {
    if (!availabilityForm.day || !availabilityForm.startTime || !availabilityForm.endTime) {
      return;
    }

    setProfileForm((prev) => ({
      ...prev,
      availability: [
        ...prev.availability,
        {
          id: Date.now(),
          day: availabilityForm.day,
          startTime: availabilityForm.startTime,
          endTime: availabilityForm.endTime
        }
      ]
    }));
    setAvailabilityForm(emptyAvailabilityForm);
  };

  const handleRemoveAvailability = (id) => {
    setProfileForm((prev) => ({
      ...prev,
      availability: prev.availability.filter((slot) => slot.id !== id)
    }));
  };

  const handleSaveAvailability = (e) => {
    e.preventDefault();
    updateUser(currentUser.id, profileForm);
    setShowAvailabilityModal(false);
  };

  return (
    <div className="guru-page" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <NotificationBanner />
      <div className="dashboard-layout guru-layout" style={{ flex: 1, height: 'auto', minHeight: 0 }}>
        <ServerSidebar onAddClass={() => setShowAddClassModal(true)} />
        <ChannelSidebar
          currentUser={currentUser}
          onEditProfile={() => setShowAvailabilityModal(true)}
          onLogout={handleLogout}
          userRole="guru"
        />
        <MainContent />
        <RightSidebar />
      </div>

      {showAddClassModal && (
        <div className="modal-overlay" onClick={() => setShowAddClassModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Buat Kelas Baru</h2>
                <p className="guru-modal-copy">Kelas baru akan langsung muncul di workspace guru dan tersedia untuk siswa join.</p>
              </div>
              <button className="close-modal" type="button" onClick={() => setShowAddClassModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleAddClass}>
              <div className="form-group">
                <label>Nama Kelas</label>
                <input
                  type="text"
                  name="name"
                  value={classForm.name}
                  onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                  placeholder="Contoh: Matematika"
                  required
                />
              </div>

              <div className="form-group">
                <label>Deskripsi</label>
                <input
                  type="text"
                  name="description"
                  value={classForm.description}
                  onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
                  placeholder="Deskripsi singkat kelas"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddClassModal(false)}>
                  Batal
                </button>
                <button type="submit" className="submit-btn">
                  <Check size={18} />
                  <span>Buat Kelas</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAvailabilityModal && (
        <div className="modal-overlay" onClick={() => setShowAvailabilityModal(false)}>
          <div className="modal-content guru-profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Profil Guru & Jam Kosong</h2>
                <p className="guru-modal-copy">Informasi ini akan tampil ke siswa agar mereka tahu kapan kamu bisa dihubungi.</p>
              </div>
              <button className="close-modal" type="button" onClick={() => setShowAvailabilityModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSaveAvailability}>
              <div className="form-group">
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

              <div className="form-group">
                <label>Deskripsi Guru</label>
                <textarea
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Tuliskan gaya mengajar atau deskripsi singkat"
                />
              </div>

              <div className="guru-profile-grid">
                <div className="form-group">
                  <label>Mata Pelajaran / Bidang</label>
                  <input
                    type="text"
                    value={profileForm.subject}
                    onChange={(e) => setProfileForm({ ...profileForm, subject: e.target.value })}
                    placeholder="Contoh: Matematika, Pemrograman"
                  />
                </div>
                <div className="form-group">
                  <label>Catatan Jam Kosong</label>
                  <input
                    type="text"
                    value={profileForm.availabilityNote}
                    onChange={(e) => setProfileForm({ ...profileForm, availabilityNote: e.target.value })}
                    placeholder="Contoh: Bisa konsultasi tugas"
                  />
                </div>
              </div>

              <div className="guru-availability-builder">
                <div className="guru-availability-head">
                  <strong>Atur hari dan jam kosong</strong>
                  <span>Tambahkan beberapa slot agar siswa mudah tahu kapan bisa hubungi guru.</span>
                </div>

                <div className="guru-availability-grid">
                  <select
                    value={availabilityForm.day}
                    onChange={(e) => setAvailabilityForm({ ...availabilityForm, day: e.target.value })}
                  >
                    <option value="Senin">Senin</option>
                    <option value="Selasa">Selasa</option>
                    <option value="Rabu">Rabu</option>
                    <option value="Kamis">Kamis</option>
                    <option value="Jumat">Jumat</option>
                    <option value="Sabtu">Sabtu</option>
                  </select>
                  <input
                    type="time"
                    value={availabilityForm.startTime}
                    onChange={(e) => setAvailabilityForm({ ...availabilityForm, startTime: e.target.value })}
                  />
                  <input
                    type="time"
                    value={availabilityForm.endTime}
                    onChange={(e) => setAvailabilityForm({ ...availabilityForm, endTime: e.target.value })}
                  />
                  <button type="button" className="guru-add-slot-btn" onClick={handleAddAvailability}>
                    <Plus size={16} />
                    <span>Tambah Slot</span>
                  </button>
                </div>

                <div className="guru-slot-list">
                  {profileForm.availability.length === 0 ? (
                    <div className="guru-slot-empty">Belum ada slot jam kosong yang ditambahkan.</div>
                  ) : (
                    profileForm.availability.map((slot) => (
                      <div key={slot.id} className="guru-slot-item">
                        <span>{slot.day} • {slot.startTime} - {slot.endTime}</span>
                        <button type="button" onClick={() => handleRemoveAvailability(slot.id)}>Hapus</button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAvailabilityModal(false)}>
                  Batal
                </button>
                <button type="submit" className="submit-btn">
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

