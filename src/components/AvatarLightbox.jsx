import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import './AvatarLightbox.css';

export default function AvatarLightbox({ imageSrc, onClose, altText = 'Foto Profil' }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="avatar-lightbox-overlay" onClick={onClose}>
      <div className="avatar-lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img src={imageSrc} alt={altText} className="avatar-lightbox-img" />
      </div>
      <button className="avatar-lightbox-close" onClick={onClose}>
        <X size={24} />
      </button>
      <span className="avatar-lightbox-caption">{altText}</span>
    </div>
  );
}

