import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { X, Paperclip, CheckCircle, AlertCircle, Link2, Star, Upload } from 'lucide-react';
import './MainContent.css';

const AssignmentSubmitModal = ({ isOpen, onClose, taskId, classId }) => {
  const { currentUser } = useAuth();
  const { submitAssignment, editStudentSubmission, deleteStudentSubmission, getStudentSubmissions, getSubmissionStatus } = useAppContext();
  const fileInputRef = useRef(null);
  const [submissionText, setSubmissionText] = useState('');
  const [files, setFiles] = useState([]); // Full media objects
  const [linkUrl, setLinkUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ownSubmission, setOwnSubmission] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const lastLoadedId = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      lastLoadedId.current = null;
      return;
    }

    const currentId = `${classId}-${taskId}`;
    if (isOpen && currentUser && classId && taskId && lastLoadedId.current !== currentId) {
      const submission = getStudentSubmissions(classId, taskId, currentUser.id);
      if (submission) {
        setOwnSubmission(submission);
        setSubmissionText(submission.text || '');
        setFiles(submission.files || []);
        setIsEditing(submission.status === 'submitted' && submission.status !== 'completed');
      } else {
        setOwnSubmission(null);
        setSubmissionText('');
        setFiles([]);
        setIsEditing(false);
      }
      lastLoadedId.current = currentId;
    }
  }, [isOpen, classId, taskId, currentUser, getStudentSubmissions]);

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB to match backend
  const [uploadError, setUploadError] = useState('');

const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Inline base64 reader (matches AppContext/MainContent)
  const readFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = useCallback(async (e) => {
    setUploadError('');
    try {
      const newFilesArray = Array.from(e.target.files);
      if (newFilesArray.length === 0) return;

      const validFiles = newFilesArray.filter(file => file.size <= MAX_FILE_SIZE);
      const skippedCount = newFilesArray.length - validFiles.length;
      if (skippedCount > 0) {
        setUploadError(`${skippedCount} file terlalu besar (max 15MB per file).`);
      }

      const newMediaPromises = validFiles.map(async (file) => {
        const base64 = await readFileToBase64(file);
        return {
          name: file.name,
          size: file.size,
          type: file.type,
          mime: file.type.split('/')[0] || 'file',
          content: base64
        };
      });

      const newMedia = await Promise.all(newMediaPromises);
      setFiles(prev => [...prev, ...newMedia]);
      e.target.value = '';
    } catch (error) {
      console.error('File upload error:', error);
      setUploadError('Gagal memproses file.');
    }
  }, []);

  const handleRemoveFile = useCallback((index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleDeleteSubmission = async () => {
    setShowDeleteConfirm(false);
    const result = await deleteStudentSubmission(classId, taskId);
    if (result.success) {
      setOwnSubmission(null);
      setSubmissionText('');
      setFiles([]);
      setLinkUrl('');
      setUploadError('');
    } else {
      setUploadError(result.message || 'Gagal menghapus tugas');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submissionText.trim() && files.length === 0 && !linkUrl.trim()) return;

    const status = getSubmissionStatus(classId, taskId, currentUser.id);
    if (status === 'completed') {
      setUploadError('Tugas sudah selesai dan tidak bisa diubah lagi');
      return;
    }

    setIsSubmitting(true);
    setUploadError('');
    
    try {
      let finalFiles = [...files];
      if (linkUrl.trim()) {
        finalFiles.push({
          type: 'link',
          name: 'Tautan Tugas',
          url: linkUrl.trim()
        });
      }

      const submissionData = {
        text: submissionText.trim(),
        files: finalFiles,
        submittedAt: ownSubmission?.submittedAt || new Date().toLocaleString('id-ID')
      };

      let result;
      if (ownSubmission && isEditing) {
        result = await editStudentSubmission(classId, taskId, submissionData);
      } else {
        result = await submitAssignment(classId, taskId, submissionData);
      }

      if (result.success) {
        setOwnSubmission(result.submission);
        setIsEditing(true);
        setFiles([]);
        setLinkUrl('');
        setUploadError('');
        if (!ownSubmission) onClose(); // Close only on first submit
      } else {
        setUploadError(result.message || 'Gagal menyimpan tugas.');
      }
    } catch (error) {
      console.error('Submit error:', error);
      setUploadError('Gagal menyimpan tugas. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup on unmount (no previewUrls to cleanup now)
  useEffect(() => {
    return () => {};
  }, []);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 10000
    }}>
      <div className="modal-content assignment-modal" onClick={e => e.stopPropagation()} style={{
        background: '#1e293b',
        color: '#f8fafc',
        width: '100%',
        maxWidth: '650px',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '90vh'
      }}>
        <div className="modal-header" style={{
          padding: '20px 24px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0, color: '#f8fafc' }}>Kumpulkan Tugas</h2>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '4px 0 0 0' }}>Lengkapi jawaban dan lampiran file Anda.</p>
          </div>
          <button className="close-modal" onClick={onClose} style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: 'none',
            color: '#94a3b8',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {ownSubmission && (
            <div style={{
              background: ownSubmission.isLate ? 'rgba(239, 68, 68, 0.05)' : 'rgba(34, 197, 94, 0.05)',
              border: `1px solid ${ownSubmission.isLate ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)'}`,
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: ownSubmission.isLate ? '#ef4444' : '#22c55e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                flexShrink: 0
              }}>
                <CheckCircle size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', fontSize: '0.85rem', color: ownSubmission.isLate ? '#fca5a5' : '#86efac' }}>
                  {ownSubmission.isLate ? 'Status: Terlambat' : 'Status: Sudah Dikumpulkan'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  Dikirim pada {ownSubmission.submittedAt}
                </div>
              </div>
              {ownSubmission.status !== 'completed' && (
                <button 
                  type="button" 
                  onClick={() => setShowDeleteConfirm(true)}
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  Tarik Tugas
                </button>
              )}
            </div>
          )}

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8' }}>
              <Star size={14} /> JAWABAN / PENJELASAN
            </label>
            <textarea
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Tuliskan jawaban atau keterangan tugasmu di sini..."
              style={{
                width: '100%',
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '16px',
                color: '#f1f5f9',
                fontSize: '0.95rem',
                minHeight: '140px',
                lineHeight: '1.6',
                resize: 'vertical',
                transition: 'all 0.2s',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.08)'}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8' }}>
              <Paperclip size={14} /> LAMPIRAN FILE
            </label>
            <div 
              onClick={handleUploadClick}
              style={{
                background: 'rgba(15, 23, 42, 0.3)',
                border: '2px dashed rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}
              onMouseOver={(e) => { e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.4)'; e.currentTarget.style.background = 'rgba(59, 130, 246, 0.02)'; }}
              onMouseOut={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'; e.currentTarget.style.background = 'rgba(15, 23, 42, 0.3)'; }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                onChange={handleFileChange}
                hidden
              />
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: 'rgba(59, 130, 246, 0.1)',
                color: '#3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Upload size={20} />
              </div>
              <div>
                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#f1f5f9' }}>Tambah Lampiran</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Pilih file dari perangkatmu (Maks 15MB)</div>
              </div>
            </div>

            {uploadError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.08)',
                color: '#fca5a5',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.8rem',
                marginTop: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid rgba(239, 68, 68, 0.15)'
              }}>
                <AlertCircle size={14} />
                {uploadError}
              </div>
            )}

            {files.length > 0 && (
              <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {files.map((fileMeta, index) => (
                  <div key={index} style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      background: '#334155',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0
                    }}>
                      {(fileMeta.mime === 'image' || (fileMeta.type && fileMeta.type.startsWith('image/'))) ? (
                        <img 
                          src={fileMeta.content} 
                          alt={fileMeta.name} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                      ) : (
                        <span style={{ fontSize: '14px' }}>📄</span>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: '600', color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {fileMeta.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                        {fileMeta.type === 'link' ? 'Tautan Luar' : `${Math.round(fileMeta.size / 1024)} KB`}
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveFile(index)}
                      style={{
                        background: 'transparent',
                        color: '#64748b',
                        border: 'none',
                        width: '24px',
                        height: '24px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
                      onMouseOut={(e) => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.background = 'transparent'; }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8' }}>
              <Link2 size={14} /> TAUTAN (OPSIONAL)
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Masukkan link Google Drive atau sumber lain..."
              style={{
                width: '100%',
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '12px 16px',
                color: '#f1f5f9',
                fontSize: '0.9rem',
                outline: 'none',
                transition: 'all 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.08)'}
            />
          </div>

          {ownSubmission && (ownSubmission.feedback || ownSubmission.grade !== undefined) && (
            <div style={{
              marginTop: '12px',
              padding: '16px',
              background: 'rgba(59, 130, 246, 0.05)',
              border: '1px solid rgba(59, 130, 246, 0.15)',
              borderRadius: '12px',
              animation: 'slideUp 0.3s ease-out'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#60a5fa' }}>
                <Star size={16} fill="currentColor" />
                <span style={{ fontWeight: '700', fontSize: '0.85rem', letterSpacing: '0.5px' }}>FEEDBACK GURU</span>
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                {ownSubmission.grade !== undefined && (
                  <div style={{ textAlign: 'center', padding: '10px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '10px', minWidth: '70px' }}>
                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700', marginBottom: '4px' }}>NILAI</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#f8fafc' }}>{ownSubmission.grade}</div>
                  </div>
                )}
                {ownSubmission.feedback && (
                  <div style={{ flex: 1, color: '#cbd5e1', fontSize: '0.85rem', lineHeight: '1.6', fontStyle: 'italic', display: 'flex', alignItems: 'center' }}>
                    "{ownSubmission.feedback}"
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        <div className="modal-footer" style={{
          padding: '20px 24px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button type="button" className="cancel-btn" onClick={onClose} style={{
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#cbd5e1',
            padding: '10px 20px',
            borderRadius: '10px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}>
            Batal
          </button>
          <button 
            type="submit" 
            onClick={handleSubmit}
            disabled={isSubmitting}
            style={{
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              padding: '10px 24px',
              borderRadius: '10px',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
              transition: 'all 0.2s',
              opacity: isSubmitting ? 0.7 : 1
            }}
          >
            {isSubmitting ? 'Menyimpan...' : (ownSubmission ? 'Update Tugas' : 'Kumpulkan Tugas')}
          </button>
        </div>

        {showDeleteConfirm && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.9)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 10
          }}>
            <div style={{
              background: '#1e293b',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '350px',
              textAlign: 'center',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <AlertCircle size={32} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '8px' }}>Batalkan Pengumpulan?</h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '24px', lineHeight: '1.5' }}>
                Seluruh jawaban dan lampiran Anda akan dihapus. Anda dapat mengumpulkan ulang nanti.
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={() => setShowDeleteConfirm(false)}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#f1f5f9',
                    padding: '10px',
                    borderRadius: '10px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Tidak
                </button>
                <button 
                  onClick={handleDeleteSubmission}
                  style={{
                    flex: 1,
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '10px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentSubmitModal;
