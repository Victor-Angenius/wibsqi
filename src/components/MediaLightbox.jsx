import React from 'react';
import { X, Download, AlertCircle, File } from 'lucide-react';

import './MediaLightbox.css';

const MediaLightbox = ({ isOpen, onClose, media, onDownload }) => {
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    if (isOpen && media) {
      setError(null);
      
      if (!media.name || !media.size) {
        setError('Data media tidak lengkap');
      } else if (!media.content) {
        setError('Konten media tidak ada');
      }
      
      console.log('Lightbox opened:', media.name, 'mime:', media.mime);
    }
  }, [isOpen, media]);

  const getPreviewSrc = () => {
    // Priority: content (base64 - reliable), previewUrl (blob - transient), fallback
    if (media.content && media.content.startsWith('data:')) {
      console.log('Using base64 content (reliable)');
      return media.content;
    }
    if (media.previewUrl) {
      console.log('Using previewUrl (transient):', media.previewUrl.substring(0, 50));
      return media.previewUrl;
    }
    console.warn('No valid src for:', media.name);
    return '/placeholder-image.png';
  };


  const renderPreview = () => {
    if (error) {
      return (
        <div className="error-preview">
          <AlertCircle size={48} />
          <p>{error}</p>
          <p>Tekan Download untuk simpan file</p>
        </div>
      );
    }

    const previewSrc = getPreviewSrc();
    console.log('Using preview src:', previewSrc.substring(0, 50));

    if (media.mime === 'image') {
      return (
        <img 
          src={previewSrc} 
          alt={media.name} 
          className="lightbox-image"
          onLoad={() => console.log('✓ Image loaded:', media.name)}
          onError={(e) => {
            console.error('✗ Image failed:', media.name, previewSrc.substring(0, 30));
            setError('Gambar tidak bisa ditampilkan - Download OK');
            e.currentTarget.src = '/placeholder-image.png';
          }}
        />
      );
    }
    
    if (media.mime === 'video') {
      return (
        <video 
          src={previewSrc} 
          controls 
          className="lightbox-video"
          onError={(e) => {
            console.error('Video failed');
            setError('Video tidak didukung');
          }}
        >
          Video tidak didukung
        </video>
      );
    }
    
    if (media.mime === 'pdf') {
      return (
        <div className="pdf-lightbox">
          <iframe 
            src={previewSrc} 
            className="pdf-iframe"
            title="PDF Preview"
          />
        </div>
      );
    }

    return (
      <div className="file-lightbox">
        <div className="file-icon-large">
          <File size={48} />
          <span>{media.mime?.toUpperCase() || 'FILE'}</span>
        </div>
        <span>{media.name}</span>
        <p>Klik Download</p>
      </div>
    );
  };

  if (!isOpen || !media) return null;

  return (
    <div className="modal-overlay media-lightbox-overlay" onClick={onClose}>
      <div className="modal-content media-lightbox-content" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-header">
          <div className="media-title">
            <h3>{media.name}</h3>
            <span>{Math.round(media.size / 1024)} KB</span>
            {error && <span className="error-badge">Error</span>}
          </div>
          <button className="close-modal" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="lightbox-body">
          {renderPreview()}
        </div>
        <div className="lightbox-footer">
          <button className="download-btn-large" onClick={() => onDownload(media)}>
            <Download size={20} />
            Download {media.name}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaLightbox;

