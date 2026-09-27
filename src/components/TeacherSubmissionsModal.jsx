import React, { useState } from 'react';
import { Eye, X, Download, Trash2, AlertCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import MediaLightbox from './MediaLightbox';



const TeacherSubmissionsModal = ({
  isOpen,
  onClose,
  classId,
  taskId,
  onMediaDoubleClick
}) => {
  const { users } = useAuth();
  const {
    currentClass,
    listTaskSubmissions,
    getTaskStats,
    addFeedback,
    teacherDeleteSubmission
  } = useAppContext();


  const [submissionFeedbacks, setSubmissionFeedbacks] = React.useState({});
  const [feedbackLoading, setFeedbackLoading] = React.useState({});
  const [deleteLoading, setDeleteLoading] = React.useState({});
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [selectedSubmission, setSelectedSubmission] = React.useState(null);
  const [deleteError, setDeleteError] = React.useState('');


  if (!isOpen) return null;

  const submissions = listTaskSubmissions(classId, taskId);
  const stats = getTaskStats(classId, taskId);

  const handleFeedbackSave = async (studentId, feedback) => {
    if (!feedback.trim()) return;
    const studentIdStr = String(studentId);
    setFeedbackLoading(prev => ({...prev, [studentIdStr]: true}));
    const result = await addFeedback(classId, taskId, studentId, feedback);
    if (result.success) {
      setSubmissionFeedbacks(prev => ({...prev, [studentIdStr]: ''}));
    }
    setFeedbackLoading(prev => ({...prev, [studentIdStr]: false}));
  };

const handleDownload = (media) => {
    // Reuse handleDownload logic from MainContent via context or implement here
    try {
      if (!media || !media.name) {
        alert('File tidak valid untuk download');
        return;
      }
      if (media.url) {
        window.open(media.url, '_blank');
        return;
      }
      const [header, data] = media.content.split(',');
      const mime = header.match(/:(.*?);/)?.[1] || 'application/octet-stream';
      const byteCharacters = atob(data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = media.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert(`Gagal download ${media?.name}: ${error.message}`);
    }
  };

  const handleMediaDoubleClick = (e, media) => {
    e.stopPropagation();
    onMediaDoubleClick(media);
  };

  const handleDeleteClick = (submission) => {
    setSelectedSubmission(submission);
    setShowDeleteModal(true);
    setDeleteError('');
  };

  const handleDeleteConfirm = async () => {
    if (!selectedSubmission) return;
    
    const studentIdStr = String(selectedSubmission.studentId);
    setDeleteLoading(prev => ({...prev, [studentIdStr]: true}));
    setDeleteError('');
    
    try {
      const result = await teacherDeleteSubmission(classId, taskId, selectedSubmission.studentId);
      if (result.success) {
        setShowDeleteModal(false);
        setSelectedSubmission(null);
        // Force re-render by triggering a state update
        setDeleteLoading(prev => ({...prev, [studentIdStr]: false}));
      } else {
        setDeleteError(result.message || 'Gagal menghapus pengumpulan');
      }
    } catch (error) {
      console.error('Delete submission error:', error);
      setDeleteError('Terjadi kesalahan saat menghapus pengumpulan');
    } finally {
      setDeleteLoading(prev => ({...prev, [studentIdStr]: false}));
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setSelectedSubmission(null);
    setDeleteError('');
  };


  if (submissions.length === 0) {
    return (
      <div className="submissions-modal-overlay modal-overlay" onClick={onClose}>
        <div className="submission-modal-large modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
              <h2 className="modal-title">
                <Eye size={20} className="icon-with-margin" />
                <span className="modal-title-text">PENGUMPULAN</span>
              </h2>


            <button className="close-modal" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
          <div className="empty-panel">
            <div>Belum ada pengumpulan</div>
            <p>Siswa akan mengumpulkan tugas di sini.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="submissions-modal-overlay modal-overlay" onClick={onClose}>
        <div className="submission-modal-large modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2 className="modal-title">
              <Eye size={20} className="icon-with-margin" />
              PENGUMPULAN
            </h2>



            <button className="close-modal" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
          <div className="submissions-content">
            <div className="task-stats-header" style={{marginBottom: '20px'}}>
              <div className="stat-item">
                <span className="stat-number">{stats.totalSubs}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{stats.completedCount}</span>
                <span className="stat-label">Selesai</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{stats.feedbackSentCount}</span>
                <span className="stat-label">Feedback</span>
              </div>
            </div>
            <div className="submissions-list">
              {submissions.map((sub) => {
                const student = users.find(u => u.id === sub.studentId);
                const studentIdStr = String(sub.studentId);
                const currentFeedback = submissionFeedbacks[studentIdStr] || sub.feedback || '';
                const isLoading = feedbackLoading[studentIdStr];
                return (
                  <div key={sub.studentId} className="submission-item">
                    <div className="submission-header">
                      <div className="avatar" style={{ backgroundColor: '#5865F2' }}>
                        {student?.name?.[0] || 'S'}
                      </div>
                      <div>
                        <h4>{student?.name || `Siswa ${sub.studentId}`}</h4>
                        <span>{sub.submittedAt}</span>
                        {sub.isLate && <span className="late-badge">TERLAMBAT</span>}
                        {sub.status === 'completed' && <span className="status-badge completed">SELESAI</span>}
                      </div>
                    </div>
                    {sub.text && <p>{sub.text}</p>}
                    {sub.files && sub.files.length > 0 && (
                      <div className="submission-files">
                        {sub.files.map((file, fidx) => (
                          <div key={fidx} className="media-item" onDoubleClick={(e) => handleMediaDoubleClick(e, file)}>
                            {file.mime === 'image' ? (
                              <img src={file.content} alt={file.name} />
                            ) : (
                              <div className="file-icon-large">
                                📄 {file.name}
                              </div>
                            )}
                            <button onClick={(e) => { e.stopPropagation(); handleDownload(file); }}>
                              <Download size={16} />
                            </button>

                          </div>
                        ))}
                      </div>
                    )}
                    {sub.feedback ? (
                      <div className="feedback-section">
                        <strong>Feedback Guru:</strong>
                        <p>{sub.feedback}</p>
                      </div>
                    ) : (
                      <div className="submission-actions">
                        <textarea
                          className="feedback-textarea"
                          placeholder="Tulis feedback untuk siswa ini..."
                          value={currentFeedback}
                          onChange={(e) => setSubmissionFeedbacks(prev => ({
                            ...prev,
                            [studentIdStr]: e.target.value
                          }))}
                        />
                        <button
                          className="feedback-save-btn"
                          onClick={() => handleFeedbackSave(sub.studentId, currentFeedback)}
                          disabled={isLoading || !currentFeedback.trim()}
                        >
                          {isLoading ? 'Menyimpan...' : 'Simpan Feedback'}
                        </button>
                                              </div>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Bulk actions removed for Guru → Classroom → Tugas */}

          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedSubmission && (
        <div className="modal-overlay" onClick={handleDeleteCancel}>
          <div className="modal-content delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Konfirmasi Hapus Pengumpulan</h3>
              <button className="close-modal" onClick={handleDeleteCancel}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="delete-warning">
                <AlertCircle size={48} color="#ED4245" />
                <p>
                  Apakah Anda yakin ingin menghapus pengumpulan tugas dari siswa{' '}
                  <strong>{users.find(u => u.id === selectedSubmission.studentId)?.name || `Siswa ${selectedSubmission.studentId}`}</strong>?
                </p>
                <ul>
                  <li>Semua file dan link yang terkait akan dihapus permanen</li>
                  <li>Feedback yang sudah diberikan akan hilang</li>
                  <li>Tindakan ini tidak dapat dibatalkan</li>
                </ul>
              </div>
              {deleteError && (
                <div className="error-message">
                  <AlertCircle size={16} />
                  <span>{deleteError}</span>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button 
                className="cancel-btn" 
                onClick={handleDeleteCancel}
                disabled={deleteLoading[String(selectedSubmission.studentId)]}
              >
                Batal
              </button>
              <button 
                className="delete-confirm-btn" 
                onClick={handleDeleteConfirm}
                disabled={deleteLoading[String(selectedSubmission.studentId)]}
              >
                {deleteLoading[String(selectedSubmission.studentId)] ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}


    </>
  );
};

export default TeacherSubmissionsModal;

