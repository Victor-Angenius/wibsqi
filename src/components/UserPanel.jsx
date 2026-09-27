import React, { useState } from 'react';
import { PencilLine, LogOut, GraduationCap, UserRound, Camera, Bot } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import AvatarLightbox from './AvatarLightbox';
import './UserPanel.css';

export default function UserPanel({ currentUser, onEditProfile, onLogout, role }) {
  if (!currentUser) return null;

  const isGuru = role === 'guru';
  const [showLightbox, setShowLightbox] = useState(false);
  const { setIsSettingsOpen } = useAppContext();

  const handleAvatarClick = () => {
    if (currentUser.avatar) {
      setShowLightbox(true);
    } else {
      onEditProfile();
    }
  };

  return (
    <div className="user-panel">
      <div className="user-panel-main">
        <button
          className="user-panel-avatar-btn"
          type="button"
          onClick={handleAvatarClick}
          title={currentUser.avatar ? 'Lihat Foto Profil' : (isGuru ? 'Atur Profil' : 'Edit Profil')}
        >
          <div className={`user-panel-avatar ${isGuru ? 'guru-avatar' : 'siswa-avatar'}`}>
            {currentUser.avatar ? (
              <img src={currentUser.avatar} alt={currentUser.name} className="user-panel-avatar-img" />
            ) : (
              isGuru ? <GraduationCap size={18} /> : <UserRound size={18} />
            )}
            <div className="user-panel-avatar-overlay">
              <Camera size={14} />
            </div>
          </div>
        </button>
        <div className="user-panel-info">
          <strong className="user-panel-name">{currentUser.name}</strong>
          <span className="user-panel-role">{isGuru ? 'Guru' : 'Siswa'}</span>
        </div>
      </div>

      <div className="user-panel-actions">
        <button
          className="user-panel-btn"
          type="button"
          onClick={() => setIsSettingsOpen(true)}
          title="Personalisasi AI"
        >
          <Bot size={16} />
        </button>
        <button
          className="user-panel-btn"
          type="button"
          onClick={onEditProfile}
          title={isGuru ? 'Atur Profil' : 'Edit Profil'}
        >
          <PencilLine size={16} />
        </button>
        <button
          className="user-panel-btn logout"
          type="button"
          onClick={onLogout}
          title="Logout"
        >
          <LogOut size={16} />
        </button>
      </div>

      {showLightbox && currentUser.avatar && (
        <AvatarLightbox
          imageSrc={currentUser.avatar}
          onClose={() => setShowLightbox(false)}
          altText={currentUser.name}
        />
      )}
    </div>
  );
}

