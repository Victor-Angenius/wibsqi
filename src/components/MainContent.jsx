import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { BookOpen, FileText, Folder, MoreVertical, Send, Hash, Bot, Video, CalendarClock, Users, GraduationCap, ClipboardList, Megaphone, Upload, Eye, FilePlus, X, Download, Link2, Link, CheckCircle, ChevronDown, ChevronUp, Star, Pin, Reply, Forward, Smile, AlertCircle, Calendar, Clock, Pencil, Trash2, Plus, MapPin } from 'lucide-react';
import AssignmentSubmitModal from './AssignmentSubmitModal';
import MediaLightbox from './MediaLightbox';
import './MainContent.css';

export default function MainContent() {
  const { currentUser, users } = useAuth();
  const {
    activeMapel,
    activeChannel,
    userRole,
    homeView,
    mapels,
    channels,
    setActiveMapel,
    setActiveChannel,
    currentClass,
    currentPosts,
    currentMessages,
    currentSchedule,
    currentMeet,
    currentAiMessages,
    currentStudents,
    currentSubmissions,
    upcomingTasks,
    addClassPost,
    sendClassMessage,
    updateClassSchedule,
    deleteClassSchedule,
    editClassSchedule,
    classSchedules,
    toggleClassMeet,
    sendAiMessage,
    submitAssignment,
    getStudentSubmissions,
    getSubmissionStatus,
    editStudentSubmission,
    deleteStudentSubmission,
    teacherDeleteSubmission,
    addFeedback,

    getTaskStats,
    listTaskSubmissions,
    downloadFile,
    openTaskFromSidebar,
    editClassPost,
    deleteClassPost,
    addCalendarEvent,
    addScheduledMeet,
    deleteScheduledMeet,
    scheduledMeets,
    generateRandomMeetLink,
    pinnedPosts,
    pinPost,
    unpinPost,
    starPost,
    unstarPost,
    addReaction,
    copyPost,
    formatDeadlineDate,
    editClassMessage,
    deleteClassMessage,
    localAnnouncements,
    setLocalAnnouncements
  } = useAppContext();

  const currentMapel = mapels.find((mapel) => mapel.id === activeMapel);
  const currentChannel = channels.find((channel) => channel.id === activeChannel);
  const currentTeacher = useMemo(() => {
    if (!currentClass?.guruId) {
      return null;
    }
    return users.find((user) => user.id === currentClass.guruId) || null;
  }, [currentClass, users]);

  // Post form with media metadata only
  const [postForm, setPostForm] = useState({
    type: 'announcement',
    title: '',
    content: '',
    dueDate: '',
    dueDateDate: '',
    dueDateTime: '',
    media: [],
    linkUrl: ''
  });
  // Local preview URLs (not persisted)
  const [previewUrls, setPreviewUrls] = useState([]);

  // Inline base64 reader (matches AppContext)
  const readFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Download helper - create blob from dataURL/content
  const handleDownload = useCallback((media) => {
    try {
      if (!media || !media.name) {
        alert('File tidak valid untuk download');
        return;
      }

      console.log('Downloading:', media.name, media.mime);

      let url;
      if (media.content && media.content.startsWith('data:')) {
        // Base64 dataURL
        const [header, data] = media.content.split(',');
        if (!data) throw new Error('Invalid dataURL format');

        const mime = header.match(/:(.*?);/)?.[1] || 'application/octet-stream';
        const blob = base64ToBlob(data, mime);
        url = URL.createObjectURL(blob);
      } else if (media.url) {
        // External URL
        window.open(media.url, '_blank');
        return;
      } else {
        // Fallback
        url = '#';
        throw new Error('No downloadable content or URL');
      }

      const a = document.createElement('a');
      a.href = url;
      a.download = media.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }

      console.log('Download initiated:', media.name);
    } catch (error) {
      console.error('Download failed:', media?.name, error);
      alert(`❌ Gagal download ${media?.name || 'file'}: ${error.message}`);
    }
  }, []);


  const base64ToBlob = (base64, mime) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mime });
  };

  const [chatMessage, setChatMessage] = useState('');
  const [scheduleForm, setScheduleForm] = useState({
    classId: 'global',
    title: '',
    day: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    note: ''
  });
  const resetScheduleForm = () => setScheduleForm({
    classId: 'global',
    title: '',
    day: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    note: ''
  });
  // Edit schedule state
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [deletingSchedule, setDeletingSchedule] = useState(null);
  const [showDeleteScheduleConfirm, setShowDeleteScheduleConfirm] = useState(false);
  const [deletingScheduledMeet, setDeletingScheduledMeet] = useState(null);
  const [showDeleteScheduledMeetConfirm, setShowDeleteScheduledMeetConfirm] = useState(false);
  const [classroomTab, setClassroomTab] = useState('pengumuman');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [meetForm, setMeetForm] = useState({ link: '', note: '', date: '', time: '', isScheduled: false });
  const [showMeetForm, setShowMeetForm] = useState(false);
  const [showMediaLightbox, setShowMediaLightbox] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [selectedTaskForSubs, setSelectedTaskForSubs] = useState(null);

  // Chat interaction state
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [replyingToMsgId, setReplyingToMsgId] = useState(null);
  const chatInputRef = useRef(null);

  // Teacher submissions modal state
  const [submissionFeedbacks, setSubmissionFeedbacks] = useState({});
  const [submissionGrades, setSubmissionGrades] = useState({});
  const [feedbackLoading, setFeedbackLoading] = useState({});
  const [showTeacherDeleteConfirm, setShowTeacherDeleteConfirm] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);

  // Edit Post state
  const [showEditPostModal, setShowEditPostModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editPostForm, setEditPostForm] = useState({
    title: '',
    content: '',
    dueDate: '',
    linkUrl: '',
    media: [],
    maxGrade: ''
  });

  const [activeMenuId, setActiveMenuId] = useState(null);
  const [showReactionPickerId, setShowReactionPickerId] = useState(null);


  const handleMediaDoubleClick = (e, media) => {
    e.stopPropagation();
    setSelectedMedia(media);
    setShowMediaLightbox(true);
  };

  // Remove the useEffect that resets scheduleForm based on currentSchedule
  // as it causes the form to reset while the user is typing if currentSchedule
  // (which is a computed value in AppContext) changes its reference.

  // Safe file metadata extractor (unused now)
  const getFileMetadata = useCallback((file) => ({
    name: file.name,
    size: file.size,
    type: file.type,
    mime: file.type.split('/')[0] || 'file'
  }), []);

  const handleMediaUpload = useCallback(async (e) => {
    try {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;

      console.log(`Processing ${files.length} files for upload...`);

      // Filter valid files (max 15MB to match AppContext/backend)
      const validFiles = files.filter(file => {
        if (file.size > 15 * 1024 * 1024) {
          console.warn(`Skipping ${file.name}: ${Math.round(file.size / 1024 / 1024)}MB > 15MB`);
          return false;
        }
        return true;
      });

      if (validFiles.length !== files.length) {
        alert(`❌ ${files.length - validFiles.length} file terlalu besar (max 15MB). Hanya ${validFiles.length} file valid diproses.`);
      }

      if (validFiles.length === 0) {
        alert('Tidak ada file valid. Semua file melebihi batas ukuran.');
        return;
      }

      // Process each file: metadata + base64 content
      const newMediaPromises = validFiles.map(async (file) => {
        try {
          console.log(`Reading ${file.name}...`);
          const base64 = await readFileToBase64(file);

          // Validate base64
          if (!base64 || typeof base64 !== 'string' || !base64.startsWith('data:')) {
            throw new Error(`Invalid base64 for ${file.name}`);
          }

          if (base64.length < 100) {
            throw new Error(`Base64 too short for ${file.name}`);
          }

          // Trim large base64 to prevent timeout/corruption
          const maxBase64Size = 8 * 1024 * 1024; // 8MB limit
          const trimmedBase64 = base64.length > maxBase64Size
            ? base64.substring(0, maxBase64Size) + '#truncated'
            : base64;

          console.log(`Base64 trimmed: ${file.name}`, { original: base64.length, trimmed: trimmedBase64.length });

          return {
            name: file.name,
            size: file.size,
            type: file.type,
            mime: file.type.split('/')[0] || 'file',
            content: trimmedBase64
          };

        } catch (fileError) {
          console.error(`Failed to process ${file.name}:`, fileError);
          return null;
        }
      });

      const newMediaResults = await Promise.all(newMediaPromises);
      const newMedia = newMediaResults.filter(Boolean);
      const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));

      if (newMedia.length !== validFiles.length) {
        alert(`⚠️ ${validFiles.length - newMedia.length} file gagal diproses. Periksa console untuk detail.`);
      }

      console.log(`✅ Added ${newMedia.length} media items`);

      setPostForm(prev => ({
        ...prev,
        media: [...prev.media, ...newMedia]
      }));
      setPreviewUrls(prev => [...prev, ...newPreviewUrls]);

      // Clear input
      e.target.value = '';
    } catch (error) {
      console.error('File upload error:', error);
      alert(`❌ Upload gagal: ${error.message || 'Coba lagi dengan file lain.'}`);
    }
  }, []);


  const handleRemoveMedia = useCallback((index) => {
    try {
      // Cleanup preview URL
      if (previewUrls[index]) {
        URL.revokeObjectURL(previewUrls[index]);
      }

      setPostForm(prev => ({
        ...prev,
        media: prev.media.filter((_, i) => i !== index)
      }));
      setPreviewUrls(prev => {
        const newUrls = prev.filter((_, i) => i !== index);
        return newUrls;
      });
    } catch (error) {
      console.error('Remove media error:', error);
    }
  }, [previewUrls]);

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    if (!postForm.title.trim() || !postForm.content.trim()) {
      return;
    }

    try {
      let finalData = { ...postForm };
      if (postForm.type === 'assignment') {
        const date = postForm.dueDateDate;
        const time = postForm.dueDateTime;
        if (date && time) {
          finalData.dueDate = `${date} ${time}`;
        }
      }
      let finalMedia = [...postForm.media];
      if (postForm.type === 'assignment' && postForm.linkUrl.trim()) {
        finalMedia.push({
          type: 'link',
          name: 'Link',
          url: postForm.linkUrl.trim()
        });
      }

      const result = await addClassPost({
        ...finalData,
        media: finalMedia
      });
      if (result.success) {
        // Cleanup local preview URLs only
        previewUrls.forEach(URL.revokeObjectURL);
        setPreviewUrls([]);
        setPostForm({ type: 'announcement', title: '', content: '', dueDate: '', dueDateDate: '', dueDateTime: '', media: [], linkUrl: '' });
      }
    } catch (error) {
      console.error('Post submit error:', error);
      alert('Gagal posting. Coba lagi.');
    }
  };


  // Cleanup on unmount
  useEffect(() => {
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    if (editingMsgId) {
      editClassMessage(currentClass.id, editingMsgId, chatMessage);
      setEditingMsgId(null);
    } else {
      sendClassMessage(chatMessage, replyingToMsgId);
      setReplyingToMsgId(null);
    }
    setChatMessage('');
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();

    if (!scheduleForm.day || !scheduleForm.startTime || !scheduleForm.endTime) {
      alert('Hari, jam mulai, dan jam selesai harus diisi!');
      return;
    }

    const scheduleData = {
      classId: scheduleForm.classId || (currentClassId === null ? 'global' : currentClassId),
      day: scheduleForm.day,
      date: scheduleForm.date,
      startTime: scheduleForm.startTime,
      endTime: scheduleForm.endTime,
      location: (scheduleForm.location || '').trim(),
      note: (scheduleForm.note || '').trim(),
      title: (scheduleForm.title || '').trim() || `Jadwal ${currentClass?.name || 'Kelas'}`
    };

    let result;
    if (editingSchedule && typeof editingSchedule === 'string') {
      result = editClassSchedule(editingSchedule, scheduleData);
    } else {
      result = updateClassSchedule(scheduleData);
    }

    if (result.success) {
      // Logic for broadcasting and AI alerts is now handled centrally 
      // within editClassSchedule/updateClassSchedule in AppContext.jsx
      resetScheduleForm();
      setEditingSchedule(null);
    } else {
      alert(result.message || 'Gagal menyimpan jadwal');
    }
  };

  const handleEditSchedule = (schedule = null) => {
    if (schedule) {
      // Edit specific schedule
      setEditingSchedule(schedule.id);
      setScheduleForm({
        classId: schedule.cId || schedule.classId || 'global',
        day: schedule.day || '',
        startTime: schedule.startTime || '',
        endTime: schedule.endTime || '',
        location: schedule.location || '',
        note: schedule.note || '',
        title: schedule.title || ''
      });
      // Scroll to the schedule creator form for better UX
      setTimeout(() => {
        const formElement = document.querySelector('.schedule-creator-card');
        if (formElement) {
          formElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    } else if (currentSchedule && currentSchedule.length > 0) {
      // Legacy edit - edit first schedule
      const firstSchedule = currentSchedule[0];
      setEditingSchedule(firstSchedule.id);
      setScheduleForm({
        day: firstSchedule.day || '',
        startTime: firstSchedule.startTime || '',
        endTime: firstSchedule.endTime || '',
        location: firstSchedule.location || '',
        note: firstSchedule.note || '',
        title: firstSchedule.title || ''
      });
    }
  };

  const handleDeleteSchedule = (schedule = null) => {
    if (schedule) {
      setDeletingSchedule(schedule);
      setShowDeleteScheduleConfirm(true);
    }
  };

  const confirmDeleteSchedule = () => {
    if (deletingSchedule) {
      const result = deleteClassSchedule(deletingSchedule.id);

      if (result.success) {
        setShowDeleteScheduleConfirm(false);
        setDeletingSchedule(null);
        setEditingSchedule(false);
        setScheduleForm({
          classId: 'global',
          title: '',
          day: '',
          startTime: '',
          endTime: '',
          location: '',
          note: ''
        });
      } else {
        alert(result.message || 'Gagal menghapus jadwal');
      }
    }
  };

  const handleCreateMeet = (e) => {
    e.preventDefault();
    if (!meetForm.link.trim()) {
      alert('Link meeting wajib diisi!');
      return;
    }

    // Validate URL format
    try {
      new URL(meetForm.link.trim());
    } catch (error) {
      alert('Link meeting tidak valid! Pastikan link dimulai dengan http:// atau https://');
      return;
    }

    if (meetForm.isScheduled) {
      if (!meetForm.date) {
        alert('Tanggal meeting wajib diisi!');
        return;
      }
      const result = addScheduledMeet({
        date: meetForm.date,
        time: meetForm.time,
        link: meetForm.link.trim(),
        note: meetForm.note,
        title: `Meeting ${currentMapel?.name || 'Kelas'}`
      });
      if (result.success) {
        setShowMeetForm(false);
        setMeetForm({ link: '', note: '', date: '', time: '', isScheduled: false });
      } else {
        alert(result.message || 'Gagal menjadwalkan meeting');
      }
    } else {
      const result = toggleClassMeet(meetForm.link.trim());
      if (result.success) {
        setShowMeetForm(false);
        setMeetForm({ link: '', note: '', date: '', time: '', isScheduled: false });
      } else {
        alert(result.message || 'Gagal memulai meeting');
      }
    }
  };

  const handleJoinMeet = () => {
    if (!currentMeet?.isLive) {
      alert('Meeting belum dimulai oleh guru!');
      return;
    }

    if (!currentMeet?.link) {
      alert('Link meeting belum tersedia! Guru harus mengatur link meeting terlebih dahulu.');
      return;
    }

    try {
      // Validate URL before opening
      const url = new URL(currentMeet.link);
      window.open(url.href, '_blank');
    } catch (error) {
      alert('Link meeting tidak valid! Hubungi guru untuk mendapatkan link yang benar.');
    }
    updateClassSchedule({ ...scheduleForm });
    setScheduleForm({ classId: 'global', title: '', day: '', date: '', startTime: '', endTime: '', note: '' });
  };

  const handleAiSubmit = async (e) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;

    setAiState('responding');
    const msgToProcess = aiMessage;
    setAiMessage('');

    const result = await sendAiMessage(msgToProcess, replyingToMsgId);

    if (result.success) {
      setAiState('speaking');

      let ttsUsed = false;
      if (aiPersona.voiceUri) {
        const cleanText = result.chat.text.replace(/[*_#`>]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const availableVoices = window.speechSynthesis.getVoices();
        const selectedVoice = availableVoices.find(v => v.voiceURI === aiPersona.voiceUri);
        if (selectedVoice) utterance.voice = selectedVoice;
        utterance.pitch = aiPersona.pitch;
        utterance.rate = aiPersona.rate;

        utterance.onend = () => {
          if (!aiPersona.speakingAudio) setAiState('idle');
        };

        // Delay 2 detik khusus untuk TTS agar tidak bertabrakan dengan SFX
        setTimeout(() => {
          window.speechSynthesis.speak(utterance);
        }, 2000);

        ttsUsed = true;
      }

      if (!ttsUsed && !aiPersona.speakingAudio) {
        setTimeout(() => setAiState('idle'), 2000);
      }
    } else {
      setAiState('idle');
    }
  };


  if (activeMapel === 'home') {
    return (
      <div className="main-content">
        <div className="main-header">
          <div className="header-title">
            <h2>{homeView === 'tasks' ? 'Tugas Mendatang' : homeView === 'schedule' ? 'Jadwal Mata Pelajaran' : 'Daftar Kelas'}</h2>
          </div>
        </div>
        <div className="main-body">
          {homeView === 'tasks' ? (
            <div className="tasks-grid" style={{ padding: '24px' }}>
              {upcomingTasks.length === 0 ? (
                <div className="empty-panel" style={{ gridColumn: '1 / -1' }}>
                  <BookOpen size={48} color="var(--text-muted)" style={{ opacity: 0.5, marginBottom: '16px' }} />
                  <h3>Belum ada tugas</h3>
                  <p>Wah, santai dulu! Saat ini belum ada tugas baru dari guru Anda. Tugas yang diberikan akan muncul di sini.</p>
                </div>
              ) : (
                upcomingTasks.map((task) => {
                  const isLate = task.dueDate === 'Terlambat';
                  const isDueToday = task.dueDate === 'Hari Ini' || task.dueDate === 'hari ini' || task.dueDate === 'Besok' || task.dueDate === 'besok';
                  const isUpcoming = !isLate && !isDueToday;

                  return (
                    <div key={task.id} className="task-card-large" onClick={() => openTaskFromSidebar(task.classId)}>
                      <div className="task-card-header">
                        <div className={`task-icon ${isLate ? 'icon-late' : isDueToday ? 'icon-today' : 'icon-upcoming'}`}>
                          <FileText size={22} />
                        </div>
                        <div className={`task-badge ${isLate ? 'badge-late' : isDueToday ? 'badge-today' : 'badge-upcoming'}`}>
                          {task.dueDate === 'Terlambat' ? 'Terlambat' : `Deadline: ${task.dueDate}`}
                        </div>
                      </div>
                      <div className="task-card-body">
                        <h3>{task.title}</h3>
                        <span className="task-class-name">{task.className}</span>
                        <p className="task-desc-preview">{task.description}</p>
                      </div>
                      <div className="task-card-footer">
                        <button className="open-task-btn">
                          Buka Tugas
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : homeView === 'schedule' ? (
            <div className="schedule-page-container">
              <div className="schedule-page-header">
                <div className="header-badge">Dashboard</div>
                <h2>Jadwal Mata Pelajaran</h2>
                <p>Kelola seluruh jadwal pengajaran rutin mingguan di sini.</p>
              </div>

              {userRole !== 'siswa' && (
                <div className="schedule-creator-card">
                  <div className="creator-header">
                    <div className="icon-circle">
                      <CalendarClock size={20} />
                    </div>
                    <div className="creator-info">
                      <h3>{editingSchedule ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}</h3>
                      <p>Pilih hari dan waktu pengajaran rutin Anda.</p>
                    </div>
                  </div>

                  <form className="schedule-creator-form" onSubmit={handleScheduleSubmit}>
                    <div className="creator-form-grid">
                      <div className="creator-field full">
                        <label>Mata Pelajaran / Nama Agenda</label>
                        <input
                          type="text"
                          placeholder="Contoh: Matematika Peminatan"
                          value={scheduleForm.title || ''}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                          required
                        />
                      </div>
                      <div className="creator-field">
                        <label>Pilih Hari</label>
                        <div className="input-icon-wrapper">
                          <Calendar size={16} />
                          <select
                            value={scheduleForm.day}
                            onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value })}
                            required
                            className="modern-select"
                          >
                            <option value="">Pilih Hari</option>
                            {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(day => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="creator-field">
                        <label>Jam Mulai</label>
                        <div className="input-icon-wrapper">
                          <Clock size={16} />
                          <input
                            type="time"
                            value={scheduleForm.startTime}
                            onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                      <div className="creator-field">
                        <label>Jam Selesai</label>
                        <div className="input-icon-wrapper">
                          <Clock size={16} />
                          <input
                            type="time"
                            value={scheduleForm.endTime}
                            onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                      <div className="creator-field full">
                        <label>Catatan Tambahan (Opsional)</label>
                        <textarea
                          placeholder="Tambahkan detail materi atau instruksi..."
                          value={scheduleForm.note}
                          onChange={(e) => setScheduleForm({ ...scheduleForm, note: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="creator-footer">
                      <button type="submit" className="schedule-submit-btn">
                        {editingSchedule ? 'Simpan Perubahan' : 'Terbitkan Jadwal'}
                      </button>
                      {editingSchedule && (
                        <button type="button" className="schedule-cancel-btn" onClick={() => {
                          setEditingSchedule(null);
                          resetScheduleForm();
                        }}>
                          Batal
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              <div className="schedule-list-container">
                <div className="list-header">
                  <h3>Daftar Jadwal Rutin</h3>
                  <div className="list-filters">
                    <span className="filter-count">
                      {Object.values(classSchedules || {}).flat().length} Total
                    </span>
                  </div>
                </div>

                <div className="schedule-items-grid">
                  {(() => {
                    const allSchedules = Object.entries(classSchedules || {}).flatMap(([cId, scheds]) => {
                      return (Array.isArray(scheds) ? scheds : [scheds]).map(s => ({ ...s, cId }));
                    });

                    const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
                    
                    const groupedSchedules = daysOfWeek.reduce((acc, day) => {
                      const dayScheds = allSchedules.filter(s => s.day === day);
                      if (dayScheds.length > 0) {
                        dayScheds.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
                        acc.push({ day, schedules: dayScheds });
                      }
                      return acc;
                    }, []);

                    const remainingScheds = allSchedules.filter(s => !daysOfWeek.includes(s.day));
                    if (remainingScheds.length > 0) {
                      remainingScheds.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
                      groupedSchedules.push({ day: 'Lainnya', schedules: remainingScheds });
                    }

                    return groupedSchedules.map((group, idx) => (
                      <div key={group.day} className="schedule-modern-card">
                        <div className="card-top-accent" style={{ background: 'linear-gradient(90deg, var(--accent-primary), #5865f2)' }}></div>
                        <div className="card-content-wrapper">
                          <div className="card-date-info" style={{ marginBottom: '14px' }}>
                            <div className="date-box">
                              <span className="date-day" style={{ fontSize: '20px', fontWeight: '800', color: 'var(--header-primary)', textTransform: 'none', letterSpacing: 'normal' }}>
                                {group.day}
                              </span>
                              <span className="date-full" style={{ fontSize: '12px', marginTop: '2px' }}>
                                Jadwal Mingguan • {group.schedules.length} Kegiatan
                              </span>
                            </div>
                          </div>

                          <div className="schedule-day-items" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
                            {group.schedules.map((sched, sIdx) => (
                              <div key={sched.id || sIdx} className="schedule-item-row" style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px',
                                padding: '12px 14px',
                                borderRadius: '10px',
                                background: 'var(--bg-primary)',
                                border: '1px solid var(--divider)',
                                position: 'relative'
                              }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: 0 }}>
                                    <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-normal)', wordBreak: 'break-word' }}>
                                      {sched.title}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
                                      <Clock size={12} color="var(--accent-primary)" />
                                      <span style={{ fontWeight: '600' }}>{sched.startTime} - {sched.endTime} WIB</span>
                                    </div>
                                  </div>
                                  
                                  {userRole !== 'siswa' && (
                                    <div className="card-admin-actions" style={{ flexShrink: 0, marginTop: '2px' }}>
                                      <button className="admin-btn edit" onClick={() => handleEditSchedule(sched)} title="Edit Jadwal">
                                        <Pencil size={12} />
                                      </button>
                                      <button className="admin-btn delete" onClick={() => handleDeleteSchedule(sched)} title="Hapus Jadwal">
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {sched.note && (
                                  <p style={{
                                    fontSize: '12px',
                                    color: 'var(--text-muted)',
                                    lineHeight: '1.4',
                                    margin: '4px 0 0 0',
                                    paddingTop: '8px',
                                    borderTop: '1px solid rgba(255,255,255,0.04)',
                                    fontStyle: 'italic'
                                  }}>
                                    {sched.note}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ));
                  })()}

                  {(!classSchedules || Object.keys(classSchedules).length === 0 || Object.values(classSchedules).every(arr => arr.length === 0)) && (
                    <div className="schedule-empty-state">
                      <div className="empty-icon-box">
                        <Calendar size={40} />
                      </div>
                      <h4>Belum Ada Jadwal</h4>
                      <p>Mulai dengan menambahkan jadwal pelajaran rutin baru di atas.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="classroom-grid">
              {mapels.length === 0 ? (
                <div className="class-card">
                  <div className="class-card-header" style={{ backgroundColor: '#2b313c' }}>
                    <div className="class-info">
                      <h3>Belum ada kelas</h3>
                      <p>{userRole === 'guru' ? 'Gunakan tombol plus di kiri untuk membuat kelas baru.' : 'Gunakan tombol plus di kiri untuk join kelas dari guru.'}</p>
                      <span>{userRole === 'guru' ? 'Kelas baru akan langsung aktif untuk siswa.' : 'Kelas yang sudah di-join akan muncul di sini.'}</span>
                    </div>
                  </div>
                </div>
              ) : (
                mapels.map((mapel) => (
                  <div
                    key={mapel.id}
                    className="class-card"
                    onClick={() => {
                      setActiveMapel(mapel.id);
                      setActiveChannel('classroom');
                    }}
                  >
                    <div className="class-card-header" style={{ backgroundColor: mapel.color }}>
                      <div className="class-info">
                        <h3>{mapel.name}</h3>
                        <p>{mapel.description}</p>
                        <span>{mapel.teacher} • {mapel.studentCount} siswa</span>
                      </div>
                      <div className="teacher-avatar">
                        {mapel.icon}
                      </div>
                    </div>
                    <div className="class-card-footer">
                      <Users size={20} color="var(--text-muted)" />
                      <Folder size={20} color="var(--text-muted)" />
                      <MoreVertical size={20} color="var(--text-muted)" />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Delete Schedule Confirmation Modal */}
          {showDeleteScheduleConfirm && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10002
            }}>
              <div style={{
                background: 'white',
                padding: '26px',
                borderRadius: '16px',
                maxWidth: '420px',
                width: '100%',
                textAlign: 'center',
                color: '#000'
              }}>
                <div style={{ color: '#ef4444', marginBottom: '16px' }}>
                  <Trash2 size={48} />
                </div>
                <h3 style={{ marginBottom: '14px' }}>Hapus Jadwal?</h3>
                <p style={{ marginBottom: '24px', lineHeight: 1.6, opacity: 0.85 }}>
                  Apakah Anda yakin ingin menghapus jadwal "<strong>{deletingSchedule?.title}</strong>"{deletingSchedule?.day ? ` pada ${deletingSchedule.day}` : ''}{deletingSchedule?.startTime ? ` pukul ${deletingSchedule.startTime}` : ''}? Tindakan ini tidak dapat dibatalkan.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    style={{
                      padding: '10px 22px',
                      background: 'transparent',
                      border: '1px solid var(--divider)',
                      borderRadius: '10px',
                      color: '#000',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      setShowDeleteScheduleConfirm(false);
                      setDeletingSchedule(null);
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    style={{
                      padding: '10px 22px',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer'
                    }}
                    onClick={confirmDeleteSchedule}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="main-header shadow">
        <div className="header-title">
          <Hash size={24} color="var(--text-muted)" />
          <h2>{currentChannel?.name || activeChannel}</h2>
          <span className="header-separator">|</span>
          <span className="header-topic">{currentMapel?.name}</span>
        </div>
      </div>

      <div className="main-body">
        {activeChannel === 'classroom' && (
          <div className="classroom-feed">
            {userRole !== 'siswa' && (
              <form className="composer-card" onSubmit={handleSubmitPost}>
                <div className="composer-row">
                  <select
                    value={postForm.type}
                    onChange={(e) => setPostForm({ ...postForm, type: e.target.value })}
                  >
                    <option value="announcement">Pengumuman</option>
                    <option value="assignment">Tugas</option>
                  </select>
                  {postForm.type === 'assignment' && (
                    <div className="composer-assignment-fields">
                      <div className="field-group">
                        <label><Calendar size={14} /> Batas Tanggal</label>
                        <input
                          type="date"
                          value={postForm.dueDateDate || ''}
                          onChange={(e) => setPostForm({ ...postForm, dueDateDate: e.target.value })}
                        />
                      </div>
                      <div className="field-group">
                        <label><Clock size={14} /> Jam</label>
                        <input
                          type="time"
                          value={postForm.dueDateTime || ''}
                          onChange={(e) => setPostForm({ ...postForm, dueDateTime: e.target.value })}
                        />
                      </div>
                      <div className="field-group" style={{ flex: 2 }}>
                        <label><Link size={14} /> Link Materi (Opsional)</label>
                        <input
                          type="url"
                          placeholder="https://example.com/materi"
                          value={postForm.linkUrl}
                          onChange={(e) => setPostForm({ ...postForm, linkUrl: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="composer-row">
                  <div style={{ flex: 1, position: 'relative' }}>
                    <input
                      type="text"
                      placeholder={postForm.type === 'assignment' ? 'Judul tugas' : 'Judul pengumuman'}
                      value={postForm.title}
                      onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                      maxLength={100}
                      style={{ width: '100%', paddingRight: '50px' }}
                    />
                    <span style={{ position: 'absolute', right: '12px', top: '12px', fontSize: '11px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                      {postForm.title.length}/100
                    </span>
                  </div>
                  {(postForm.type === 'announcement' || postForm.type === 'assignment') && (
                    <label className="file-upload-btn">
                      <Upload size={16} />
                      <input
                        type="file"
                        multiple
                        onChange={handleMediaUpload}
                        accept="image/*,.pdf,.doc,.docx,.txt"
                        hidden
                      />
                      Lampiran
                    </label>
                  )}
                </div>
                <div style={{ position: 'relative', width: '100%' }}>
                  <textarea
                    placeholder="Tulis isi postingan untuk kelas ini"
                    value={postForm.content}
                    onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                    maxLength={500}
                    style={{ paddingRight: '50px' }}
                  />
                  <span style={{ position: 'absolute', right: '12px', top: '12px', fontSize: '11px', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                    {postForm.content.length}/500
                  </span>
                </div>
                {postForm.media.length > 0 && (
                  <div className="media-preview">
                    {postForm.media.map((media, index) => {
                      if (index >= previewUrls.length || !previewUrls[index]) {
                        console.warn('Preview URL missing for media:', media.name, 'index:', index);
                        return null;
                      }
                      return (
                        <div key={`form-media-${index}`} className="media-item">
                          {media.mime === 'image' ? (
                            <img
                              src={previewUrls[index]}
                              alt={media.name}
                              style={{ maxWidth: '80px', maxHeight: '80px', borderRadius: '4px' }}
                              onError={(e) => {
                                console.warn('Upload preview failed:', media.name);
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="file-icon" style={{
                              width: '80px',
                              height: '80px',
                              background: '#374151',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '24px'
                            }}>
                              {media.mime === 'pdf' ? '📄' : media.mime === 'video' ? '🎥' : '📎'}
                            </div>
                          )}
                          <div style={{ fontSize: '12px' }}>
                            <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {media.name}
                            </div>
                            <div style={{ opacity: 0.7 }}>
                              {Math.round(media.size / 1024)} KB
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveMedia(index)}
                            title="Hapus lampiran"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="composer-actions">
                  <button type="submit" className="primary-action-btn">
                    {postForm.type === 'assignment' ? 'Posting Tugas' : 'Posting Pengumuman'}
                  </button>
                </div>
              </form>
            )}

            <div className="classroom-tabs">
              <button
                className={`tab-btn ${classroomTab === 'pengumuman' ? 'active' : ''}`}
                onClick={() => setClassroomTab('pengumuman')}
              >
                <Megaphone size={18} />
                Pengumuman
              </button>
              <button
                className={`tab-btn ${classroomTab === 'tugas' ? 'active' : ''}`}
                onClick={() => setClassroomTab('tugas')}
              >
                <ClipboardList size={18} />
                Tugas
              </button>
            </div>

            {(() => {
              const posts = classroomTab === 'pengumuman'
                ? currentPosts.filter(post => post.type === 'announcement')
                : currentPosts.filter(post => post.type === 'assignment');

              if (posts.length === 0) {
                return (
                  <div className="empty-panel">
                    <BookOpen size={28} />
                    <h3>Belum ada {classroomTab === 'pengumuman' ? 'pengumuman' : 'tugas'}</h3>
                    <p>{userRole === 'guru' ? `Buat ${classroomTab === 'pengumuman' ? 'pengumuman' : 'tugas'} pertama untuk siswa.` : `Tunggu guru mengirim ${classroomTab === 'pengumuman' ? 'pengumuman' : 'tugas'} pertama.`}</p>
                  </div>
                );
              }
              const classPinnedIds = pinnedPosts[currentClass.id] || [];
              const pinnedItems = posts.filter(p => classPinnedIds.includes(p.id));
              const otherItems = posts.filter(p => !classPinnedIds.includes(p.id));

              const renderPost = (post, isPinned = false) => (
                <div key={post.id} className={`post-card ${isPinned ? 'pinned-post' : ''}`}>
                  <div className="post-header">
                    <div className="avatar" style={{ padding: 0, overflow: 'hidden', backgroundColor: currentMapel?.color }}>
                      {(() => {
                        const author = users.find(u => u.id === post.authorId);
                        return author && author.avatar ? (
                          <img src={author.avatar} alt={post.authorName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          currentMapel?.icon || post.authorName[0]
                        );
                      })()}
                    </div>
                    <div className="post-meta">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {isPinned && <Pin size={14} className="pin-icon-header" />}
                        <h4>{post.authorName} membagikan {post.type === 'assignment' ? 'tugas' : 'pengumuman'}: {post.title}</h4>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span>{post.createdAt}</span>
                        {post.editedAt && <span className="edited-indicator">(diedit jam {post.editedAt.split(' ').pop()})</span>}
                      </div>
                    </div>

                    <div className="post-dropdown-container">
                      <button
                        className={`dropdown-toggle ${activeMenuId === post.id ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === post.id ? null : post.id);
                        }}
                      >
                        {activeMenuId === post.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>

                      {activeMenuId === post.id && (
                        <div className="dropdown-overlay-menu" onClick={(e) => e.stopPropagation()}>
                          {userRole === 'guru' ? (
                            <>
                              <button onClick={() => {
                                setEditingPost(post);
                                setEditPostForm({
                                  title: post.title,
                                  content: post.content,
                                  dueDate: post.dueDate || '',
                                  linkUrl: '',
                                  media: post.media || [],
                                  maxGrade: post.maxGrade || ''
                                });
                                setShowEditPostModal(true);
                                setActiveMenuId(null);
                              }}>
                                <FileText size={16} /> Edit
                              </button>
                              <button onClick={() => { deleteClassPost(currentClass.id, post.id); setActiveMenuId(null); }} className="delete-option">
                                <X size={16} /> Hapus
                              </button>
                              <button onClick={() => {
                                if (isPinned) unpinPost(currentClass.id, post.id);
                                else pinPost(currentClass.id, post.id);
                                setActiveMenuId(null);
                              }}>
                                <Pin size={16} /> {isPinned ? 'Lepas Sematan' : 'Sematkan'}
                              </button>
                              <button onClick={() => { copyPost(post.id); setActiveMenuId(null); }}>
                                <Link2 size={16} /> Salin
                              </button>
                              <button onClick={() => setActiveMenuId(null)}>
                                <Reply size={16} /> Balas
                              </button>
                            </>
                          ) : (
                            <button onClick={() => {
                              if (isPinned) unpinPost(currentClass.id, post.id);
                              else pinPost(currentClass.id, post.id);
                              setActiveMenuId(null);
                            }}>
                              <Pin size={16} /> {isPinned ? 'Lepas Sematan' : 'Sematkan'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="post-body">
                    <p>{post.content}</p>

                    {post.reactions && post.reactions.length > 0 && (
                      <div className="post-reactions">
                        {post.reactions.map((r, i) => (
                          <div key={i} className="reaction-badge">
                            {r.emoji} <span>{r.count}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {post.media && post.media.length > 0 && (
                      <div className="post-media-grid">
                        {post.media.slice(0, 4).map((media, index) => (
                          <div key={`${post.id}-media-${index}`} className="media-item-preview">
                            <div className="media-preview-container">
                              {media.type === 'link' ? (
                                <div className="link-preview" style={{ width: '100%', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                                  <Link2 size={20} />
                                  <div className="link-info">
                                    <span className="link-name" title={media.name}>{media.name}</span>
                                    <a href={media.url} target="_blank" rel="noopener noreferrer" className="link-url" title={media.url}>
                                      {media.url}
                                    </a>
                                  </div>
                                </div>
                              ) : media.mime === 'image' ? (
                                <img
                                  src={media.content}
                                  alt={media.name}
                                  className="media-image"
                                  onDoubleClick={(e) => handleMediaDoubleClick(e, media)}
                                />
                              ) : (
                                <div className="file-icon-large">
                                  {media.mime === 'pdf' ? '📄' : '📎'}
                                  <span>{media.name}</span>
                                </div>
                              )}
                            </div>
                            {media.type !== 'link' && (
                              <button
                                className="download-btn"
                                onClick={(e) => { e.stopPropagation(); handleDownload(media); }}
                              >
                                <Download size={16} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {post.dueDate && (
                      <div className={`post-badge ${formatDeadlineDate(post.dueDate) === 'Terlambat' ? 'late' : ''}`}>
                        Deadline: {post.dueDate} ({formatDeadlineDate(post.dueDate)})
                      </div>
                    )}

                    {post.type === 'assignment' && userRole === 'siswa' && (
                      <div className="assignment-actions">
                        {(() => {
                          const ownSubmission = getStudentSubmissions(currentClass.id, post.id, currentUser.id);
                          return (
                            <div className="student-task-status">
                              {ownSubmission ? (
                                <div className={`status-indicator submitted`} style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  padding: '12px',
                                  background: '#3b82f6',
                                  color: 'white',
                                  borderRadius: '8px',
                                  marginBottom: '12px'
                                }}>
                                  <CheckCircle size={20} />
                                  <div>
                                    <strong>Terkumpul</strong>
                                    <div style={{ fontSize: '13px', opacity: 0.9 }}>
                                      {ownSubmission.submittedAt}
                                      {ownSubmission.isLate && (
                                        <span style={{
                                          marginLeft: '8px',
                                          background: 'rgba(255,255,255,0.3)',
                                          padding: '2px 6px',
                                          borderRadius: '12px',
                                          fontSize: '11px'
                                        }}>TERLAMBAT</span>
                                      )}
                                    </div>
                                    {ownSubmission.grade !== undefined && (
                                      <div style={{ marginTop: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                                        Nilai: {ownSubmission.grade}
                                      </div>
                                    )}
                                    {ownSubmission.feedback && (
                                      <div style={{ marginTop: '4px', fontSize: '13px', fontStyle: 'italic' }}>
                                        Feedback: {ownSubmission.feedback}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div
                                  className="no-submission clickable-card"
                                  style={{
                                    padding: '12px',
                                    background: 'rgba(156, 163, 175, 0.1)',
                                    border: '2px dashed #9ca3af',
                                    borderRadius: '8px',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    marginBottom: '12px'
                                  }}
                                  onClick={() => {
                                    setSelectedTaskId(post.id);
                                    setShowSubmitModal(true);
                                  }}
                                  title="Klik untuk mengumpulkan tugas"
                                >
                                  <FilePlus size={24} style={{ marginBottom: '8px', opacity: 0.5 }} />
                                  <div>Belum mengumpulkan tugas</div>
                                  <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>
                                    Klik untuk kumpulkan sekarang
                                  </div>
                                </div>
                              )}
                              {ownSubmission && (
                                <button
                                  className="submit-btn"
                                  onClick={() => {
                                    setSelectedTaskId(post.id);
                                    setShowSubmitModal(true);
                                  }}
                                  style={{
                                    background: '#f59e0b',
                                    color: 'white',
                                    border: 'none',
                                    padding: '12px 24px',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    width: '100%'
                                  }}
                                >
                                  Edit Pengumpulan
                                </button>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {post.type === 'assignment' && userRole !== 'siswa' && (
                      <div className="assignment-actions teacher-task-stats">
                        <div className="task-stats-header">
                          <div className="stat-item stat-item-pengumpulan">
                            <span className="stat-number">{getTaskStats(currentClass.id, post.id).totalSubs}</span>
                            <span className="stat-label stat-label-wrap">Pengumpulan</span>
                          </div>
                          <div className="stat-item stat-item-siswa">
                            <span className="stat-number">{currentStudents.length}</span>
                            <span className="stat-label stat-label-wrap">Siswa</span>
                          </div>
                        </div>
                        <button
                          className="view-submissions-btn primary"
                          onClick={() => {
                            setSelectedTaskForSubs(post.id);
                            setSubmissionFeedbacks({});
                            setSubmissionGrades({});
                            setFeedbackLoading({});
                            setShowSubmissionsModal(true);
                          }}
                        >
                          <Eye size={16} />
                          <span className="btn-text">Lihat Pengumpulan</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );

              return (
                <div className="posts-container">
                  {pinnedItems.length > 0 && (
                    <div className="pinned-section">
                      <div className="section-label">
                        <Pin size={16} /> Disematkan ({pinnedItems.length}/3)
                      </div>
                      {pinnedItems.map(p => renderPost(p, true))}
                    </div>
                  )}
                  {otherItems.map(p => renderPost(p, false))}
                </div>
              );
            })()}

            <AssignmentSubmitModal
              isOpen={showSubmitModal}
              onClose={() => setShowSubmitModal(false)}
              taskId={selectedTaskId}
              classId={currentClass?.id}
            />
            <MediaLightbox
              isOpen={showMediaLightbox}
              onClose={() => {
                setShowMediaLightbox(false);
                setSelectedMedia(null);
              }}
              media={selectedMedia}
              onDownload={handleDownload}
            />
            {showSubmissionsModal && selectedTaskForSubs && (
              <div className="modal-overlay" onClick={() => setShowSubmissionsModal(false)}>
                <div className="modal-content submission-modal-large" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h3><Eye size={20} style={{ marginRight: '8px' }} /> Pengumpulan Tugas: {(() => {
                      const task = currentPosts.find(p => p.id === selectedTaskForSubs);
                      return task ? task.title : 'Loading...';
                    })()}</h3>
                    <button className="close-modal" onClick={() => setShowSubmissionsModal(false)}>
                      <X size={20} />
                    </button>
                  </div>
                  <div className="submissions-list">
                    {(() => {
                      const submissions = listTaskSubmissions(currentClass.id, selectedTaskForSubs);
                      const stats = getTaskStats(currentClass.id, selectedTaskForSubs);
                      if (submissions.length === 0) {
                        return (
                          <div className="empty-panel">
                            <BookOpen size={28} />
                            <h3>Belum ada pengumpulan</h3>
                            <p>Siswa akan mengumpulkan tugas di sini.</p>
                          </div>
                        );
                      }
                      return (
                        <>
                          <div className="task-stats-header" style={{ marginBottom: '20px' }}>
                            <div className="stat-item">
                              <span className="stat-number">{stats.totalSubs}</span>
                              <span className="stat-label">Total Pengumpulan</span>
                            </div>
                            <div className="stat-item">
                              <span className="stat-number">{stats.feedbackSentCount}</span>
                              <span className="stat-label">Telah Dinilai</span>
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
                                    </div>
                                  </div>
                                  {sub.text && <p>{sub.text}</p>}
                                  {sub.files && sub.files.length > 0 && (
                                    <div className="submission-files">
                                      {sub.files.map((file, fidx) => (
                                        <div key={fidx} className="media-item" onDoubleClick={(e) => file.type !== 'link' && handleMediaDoubleClick(e, file)}>
                                          {file.type === 'link' ? (
                                            <div className="link-preview" style={{ width: '100%', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                                              <Link2 size={20} />
                                              <div className="link-info">
                                                <span className="link-name" title={file.url}>{file.name || 'Link Tugas'}</span>
                                                <a href={file.url} target="_blank" rel="noopener noreferrer" className="link-url" title={file.url} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                                                  {file.url}
                                                </a>
                                              </div>
                                            </div>
                                          ) : file.mime === 'image' ? (
                                            <img src={file.content} alt={file.name} />
                                          ) : (
                                            <div className="file-icon-large">
                                              📄 {file.name}
                                            </div>
                                          )}
                                          {file.type !== 'link' && (
                                            <button onClick={(e) => { e.stopPropagation(); handleDownload(file); }}>
                                              <Download size={16} />
                                            </button>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {sub.feedback || sub.grade !== undefined ? (
                                    <div className="feedback-section" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                      {sub.grade !== undefined && (
                                        <div>
                                          <strong>Nilai:</strong> <span style={{ background: '#3b82f6', color: 'white', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>{sub.grade}</span>
                                        </div>
                                      )}
                                      {sub.feedback && (
                                        <div>
                                          <strong>Feedback Guru:</strong>
                                          <p style={{ margin: '4px 0 0 0' }}>{sub.feedback}</p>
                                        </div>
                                      )}
                                      <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                                        <button
                                          className="delete-btn"
                                          onClick={() => {
                                            setStudentToDelete(student);
                                            setShowTeacherDeleteConfirm(true);
                                          }}
                                          style={{ padding: '6px 12px', fontSize: '12px' }}
                                        >
                                          Hapus Pengumpulan
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="submission-actions">
                                      <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
                                        <input
                                          type="number"
                                          placeholder="Nilai (0-100)"
                                          className="grade-input"
                                          style={{ width: '120px', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-main)' }}
                                          value={submissionGrades[studentIdStr] || ''}
                                          onChange={(e) => setSubmissionGrades(prev => ({
                                            ...prev,
                                            [studentIdStr]: e.target.value
                                          }))}
                                          min="0"
                                          max="100"
                                        />
                                        <textarea
                                          className="feedback-textarea"
                                          placeholder="Tulis feedback untuk siswa ini..."
                                          style={{ flex: 1, minHeight: '40px', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-main)', resize: 'vertical' }}
                                          value={currentFeedback}
                                          onChange={(e) => setSubmissionFeedbacks(prev => ({
                                            ...prev,
                                            [studentIdStr]: e.target.value
                                          }))}
                                        />
                                      </div>
                                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button
                                          className="feedback-save-btn"
                                          onClick={async () => {
                                            const gradeVal = submissionGrades[studentIdStr];
                                            if (!currentFeedback.trim() && !gradeVal) return;

                                            setFeedbackLoading(prev => ({ ...prev, [studentIdStr]: true }));
                                            const result = await addFeedback(currentClass.id, selectedTaskForSubs, sub.studentId, currentFeedback, gradeVal ? Number(gradeVal) : undefined);
                                            if (result.success) {
                                              setSubmissionFeedbacks(prev => ({ ...prev, [studentIdStr]: '' }));
                                              setSubmissionGrades(prev => ({ ...prev, [studentIdStr]: '' }));
                                            }
                                            setFeedbackLoading(prev => ({ ...prev, [studentIdStr]: false }));
                                          }}
                                          disabled={isLoading || (!currentFeedback.trim() && !submissionGrades[studentIdStr])}
                                        >
                                          {isLoading ? 'Menyimpan...' : 'Simpan Penilaian'}
                                        </button>
                                        <button
                                          className="delete-btn"
                                          onClick={() => {
                                            setStudentToDelete(student);
                                            setShowTeacherDeleteConfirm(true);
                                          }}
                                        >
                                          Hapus
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {showTeacherDeleteConfirm && studentToDelete && (
              <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10001
              }}>
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '12px',
                  maxWidth: '400px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: '#ef4444', marginBottom: '16px' }}>
                    <AlertCircle size={48} style={{ margin: '0 auto' }} />
                  </div>
                  <h3>Hapus Pengumpulan?</h3>
                  <p style={{ marginBottom: '24px', opacity: 0.8 }}>Ini akan menghapus pengumpulan tugas dari <strong>{studentToDelete.name}</strong> secara permanen.</p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button
                      style={{
                        padding: '10px 24px',
                        background: 'transparent',
                        border: '1px solid var(--divider)',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        setShowTeacherDeleteConfirm(false);
                        setStudentToDelete(null);
                      }}
                    >
                      Batal
                    </button>
                    <button
                      style={{
                        padding: '10px 24px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                      onClick={async () => {
                        try {
                          await teacherDeleteSubmission(currentClass.id, selectedTaskForSubs, studentToDelete.id);
                        } finally {
                          setShowTeacherDeleteConfirm(false);
                          setStudentToDelete(null);
                        }
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showDeleteAllConfirm && (
              <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10001
              }}>
                <div style={{
                  background: 'white',
                  padding: '24px',
                  borderRadius: '12px',
                  maxWidth: '400px',
                  textAlign: 'center'
                }}>
                  <div style={{ color: '#ef4444', marginBottom: '16px' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 9.375l.313-.28a1.5 1.5 0 0 1 2.074 0l3.5 3.5a1.5 1.5 0 0 1 0 2.074l-.28.313a1.5 1.5 0 0 1-2.074 0L12 12.626l-2.553 2.553a1.5 1.5 0 0 1-2.074 0l-.28-.313a1.5 1.5 0 0 1 0-2.074l3.5-3.5a1.5 1.5 0 0 1 2.074 0l.313.28z" />
                      <path fillRule="evenodd" d="M5.25 3.75a.75.75 0 0 1 .75-.75h12a.75.75 0 0 1 .75.75v.75a3 3 0 0 1-3 3H8.25a3 3 0 0 1-3-3V4.5a.75.75 0 0 1 .75-.75zM6 4.5a1.5 1.5 0 0 1 1.5-1.5h7.5a1.5 1.5 0 0 1 1.5 1.5v.75a4.5 4.5 0 0 1 4.5 4.5V18a.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75V9.75a4.5 4.5 0 0 1 4.5-4.5v-.75z" />
                      <path fillRule="evenodd" d="M5.25 9.75A2.25 2.25 0 0 1 7.5 7.5h9a2.25 2.25 0 0 1 2.25 2.25v11.25A2.25 2.25 0 0 1 16.5 23.25H7.5A2.25 2.25 0 0 1 5.25 21v-11.25zM6.75 9.75a.75.75 0 0 1 .75-.75h8.25a.75.75 0 0 1 .75.75V21a1.5 1.5 0 0 1-1.5 1.5H7.5a1.5 1.5 0 0 1-1.5-1.5V9.75z" />
                    </svg>
                  </div>
                  <h3>Hapus Semua Pengumpulan?</h3>
                  <p style={{ marginBottom: '24px' }}>Ini akan menghapus pengumpulan tugas. Tindakan ini tidak bisa dibatalkan.</p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <button
                      style={{
                        padding: '10px 24px',
                        background: 'transparent',
                        border: '1px solid var(--divider)',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                      onClick={() => setShowDeleteAllConfirm(false)}
                    >
                      Batal
                    </button>
                    <button
                      style={{
                        padding: '10px 24px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                      onClick={async () => {
                        try {
                          await deleteAllTaskSubmissions(currentClass.id, selectedTaskForSubs);
                        } finally {
                          setShowDeleteAllConfirm(false);
                        }
                      }}
                    >
                      Ya, Hapus Semua
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeChannel === 'chat' && (
          <div className="chat-interface">
            <div className="chat-messages">
              {currentMessages.length === 0 ? (
                <div className="empty-panel">
                  <Send size={28} />
                  <h3>Belum ada percakapan</h3>
                  <p>Mulai diskusi kelas pertama dari sini.</p>
                </div>
              ) : (
                currentMessages.map((message) => {
                  const repliedTo = message.replyToId ? currentMessages.find(m => m.id === message.replyToId) : null;
                  const isOwn = message.authorId === currentUser?.id;

                  return (
                    <div key={message.id} className={`message-item ${isOwn ? 'own-message' : ''}`}>
                      <div className="avatar" style={{ padding: 0, overflow: 'hidden', backgroundColor: message.authorRole === 'guru' ? '#22c55e' : '#5865F2' }}>
                        {(() => {
                          const author = users.find(u => u.id === message.authorId);
                          return author && author.avatar ? (
                            <img src={author.avatar} alt={message.authorName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            message.authorName[0]
                          );
                        })()}
                      </div>
                      <div className="message-content">
                        {repliedTo && (
                          <div className="reply-preview-bubble">
                            <span className="reply-author">{repliedTo.authorName}</span>
                            <p>{repliedTo.message}</p>
                          </div>
                        )}
                        <div className="message-header">
                          <h4>{message.authorName}</h4>
                          <span>{message.authorRole === 'guru' ? 'Guru' : 'Siswa'}</span>
                          <span>{message.createdAt}</span>
                          {message.isEdited && message.editedAt && (
                            <span className="edited-badge">
                              (diedit jam {message.editedAt.split(' ').pop()})
                            </span>
                          )}
                        </div>
                        <p>{message.message}</p>
                      </div>
                      <div className="message-actions">
                        <button
                          className="action-btn reply"
                          onClick={() => setReplyingToMsgId(message.id)}
                          title="Balas"
                        >
                          <Reply size={14} />
                        </button>
                        {isOwn && (
                          <>
                            <button
                              className="action-btn edit"
                              onClick={() => {
                                setEditingMsgId(message.id);
                                setChatMessage(message.message);
                                setTimeout(() => chatInputRef.current?.focus(), 0);
                              }}
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              className="action-btn delete"
                              onClick={() => deleteClassMessage(currentClass.id, message.id)}
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form className="chat-input-area" onSubmit={handleSendMessage}>
              {replyingToMsgId && (
                <div className="reply-info">
                  <div className="reply-info-text">
                    <span>Membalas ke <strong>{currentMessages.find(m => m.id === replyingToMsgId)?.authorName}</strong></span>
                    <p>{currentMessages.find(m => m.id === replyingToMsgId)?.message}</p>
                  </div>
                  <button type="button" className="cancel-reply" onClick={() => setReplyingToMsgId(null)}>
                    <X size={14} />
                  </button>
                </div>
              )}
              {editingMsgId && (
                <div className="edit-info">
                  <span>Sedang mengedit pesan...</span>
                  <button type="button" className="cancel-edit" onClick={() => {
                    setEditingMsgId(null);
                    setChatMessage('');
                  }}>
                    <X size={14} />
                  </button>
                </div>
              )}
              <div className="chat-input-wrapper">
                <input
                  ref={chatInputRef}
                  type="text"
                  placeholder={editingMsgId ? "Edit pesan Anda..." : `Kirim pesan ke ${currentClass?.name}`}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      handleSendMessage(e);
                    }
                  }}
                />
                <button className="send-btn" type="submit">
                  {editingMsgId ? <CheckCircle size={18} /> : <Send size={18} />}
                </button>
              </div>
            </form>
          </div>
        )}




        {/* Delete Scheduled Meet Confirmation Modal */}
        {showDeleteScheduledMeetConfirm && (
          <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001
          }}>
            <div style={{
              background: 'white',
              padding: '24px',
              borderRadius: '12px',
              maxWidth: '400px',
              textAlign: 'center',
              color: '#000'
            }}>
              <div style={{ color: '#ef4444', marginBottom: '16px' }}>
                <CalendarClock size={48} style={{ margin: '0 auto' }} />
              </div>
              <h3 style={{ color: '#000', marginBottom: '16px' }}>Hapus Jadwal Meeting?</h3>
              <p style={{ marginBottom: '24px', opacity: 0.8, color: '#000' }}>
                Ini akan menghapus jadwal "{deletingScheduledMeet?.title}" secara permanen.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  style={{
                    padding: '10px 24px',
                    background: 'transparent',
                    border: '1px solid var(--divider)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    color: '#000'
                  }}
                  onClick={() => setShowDeleteScheduledMeetConfirm(false)}
                >
                  Batal
                </button>
                <button
                  style={{
                    padding: '10px 24px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                  onClick={async () => {
                    const res = await deleteScheduledMeet(deletingScheduledMeet.id);
                    if (res && !res.success) {
                      console.warn(res.message);
                    }
                    setShowDeleteScheduledMeetConfirm(false);
                    setDeletingScheduledMeet(null);
                  }}
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        )}

        {activeChannel === 'meet' && (() => {
          const classMeetList = (scheduledMeets?.[currentClass?.id] || []).sort((a, b) => new Date(a.date) - new Date(b.date));
          return (
            <div className="meet-interface">
              {/* Live Status Banner */}
              {currentMeet?.isLive && (
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 20px',
                  background: 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(16,185,129,0.1))',
                  border: '1px solid rgba(34,197,94,0.4)',
                  borderRadius: '12px', marginBottom: '16px',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e', animation: 'pulse 1.5s infinite' }} />
                    <div>
                      <div style={{ fontWeight: '700', color: '#22c55e', fontSize: '14px' }}>🔴 LIVE – Sesi Meeting Aktif</div>
                      <div style={{ fontSize: '12px', opacity: 0.8 }}>Dimulai oleh {currentMeet.startedBy} • {currentMeet.startedAt}</div>
                    </div>
                  </div>
                  {currentMeet.link && (
                    <a href={currentMeet.link} target="_blank" rel="noreferrer"
                      style={{ padding: '8px 16px', background: '#22c55e', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: '600', fontSize: '13px' }}>
                      Gabung Sekarang →
                    </a>
                  )}
                </div>
              )}

              {/* Meet Panel */}
              <div className="meet-panel">
                <Video size={52} color={currentMeet?.isLive ? '#22c55e' : 'var(--text-muted)'} />
                <h3>Video Meet — {currentMapel?.name}</h3>
                <p style={{ opacity: 0.7 }}>{currentMeet?.note || (currentMeet?.isLive ? 'Sesi diskusi langsung sedang berlangsung.' : 'Belum ada sesi aktif saat ini.')}</p>

                {/* Teacher Controls */}
                {userRole !== 'siswa' ? (
                  <div className="meet-controls">
                    {!currentMeet?.isLive && !showMeetForm && (
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button className="start-meet-btn" onClick={() => { setMeetForm({ ...meetForm, isScheduled: false }); setShowMeetForm(true); }}>
                          ▶ Mulai Meeting Sekarang
                        </button>
                        <button className="start-meet-btn" onClick={() => { setMeetForm({ ...meetForm, isScheduled: true }); setShowMeetForm(true); }}
                          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                          📅 Jadwalkan Meeting
                        </button>
                      </div>
                    )}

                    {showMeetForm && (
                      <form onSubmit={handleCreateMeet} style={{
                        width: '100%', maxWidth: '520px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '16px', padding: '20px',
                        backdropFilter: 'blur(12px)',
                        display: 'flex', flexDirection: 'column', gap: '14px'
                      }}>
                        <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {meetForm.isScheduled ? '📅 Jadwalkan Meeting' : '▶ Mulai Meeting Sekarang'}
                        </h4>

                        {meetForm.isScheduled && (
                          <>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                              <div>
                                <label style={{ fontSize: '11px', fontWeight: '600', opacity: 0.6, display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tanggal *</label>
                                <input type="date" value={meetForm.date}
                                  onChange={(e) => setMeetForm({ ...meetForm, date: e.target.value })}
                                  required
                                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'inherit', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                              </div>
                              <div>
                                <label style={{ fontSize: '11px', fontWeight: '600', opacity: 0.6, display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Jam</label>
                                <input type="time" value={meetForm.time}
                                  onChange={(e) => setMeetForm({ ...meetForm, time: e.target.value })}
                                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'inherit', fontSize: '14px', boxSizing: 'border-box' }}
                                />
                              </div>
                            </div>
                          </>
                        )}

                        <div>
                          <label style={{ fontSize: '11px', fontWeight: '600', opacity: 0.6, display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Link Meeting *</label>
                          <input type="url" value={meetForm.link}
                            onChange={(e) => setMeetForm({ ...meetForm, link: e.target.value })}
                            placeholder="https://meet.google.com/abc-defg-hij"
                            required
                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'inherit', fontSize: '14px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '11px', fontWeight: '600', opacity: 0.6, display: 'block', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Catatan</label>
                          <textarea value={meetForm.note}
                            onChange={(e) => setMeetForm({ ...meetForm, note: e.target.value })}
                            placeholder="Topik atau agenda meeting (opsional)"
                            rows={2}
                            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'inherit', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                          <button type="button" onClick={() => setShowMeetForm(false)}
                            style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: '13px' }}>
                            Batal
                          </button>
                          <button type="submit" style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: meetForm.isScheduled ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'linear-gradient(135deg,#22c55e,#16a34a)', color: 'white', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>
                            {meetForm.isScheduled ? 'Jadwalkan →' : 'Mulai Meeting →'}
                          </button>
                        </div>
                      </form>
                    )}

                    {currentMeet?.isLive && (
                      <button className="start-meet-btn" onClick={() => toggleClassMeet()}
                        style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
                        ⏹ Akhiri Meeting
                      </button>
                    )}
                  </div>
                ) : currentMeet?.isLive ? (
                  <div className="meet-controls">
                    <button className="start-meet-btn join-btn" onClick={handleJoinMeet}>
                      Gabung Meeting
                    </button>
                  </div>
                ) : (
                  <div className="meet-controls">
                    <p style={{ opacity: 0.6 }}>Belum ada meeting aktif saat ini. Nantikan notifikasi dari guru.</p>
                  </div>
                )}
              </div>

              {/* Scheduled Meets List */}
              {classMeetList.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                  <h4 style={{ margin: '0 0 14px 0', fontSize: '14px', fontWeight: '700', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    📋 Meeting Terjadwal
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {classMeetList.map(meet => {
                      const meetDate = new Date(meet.date);
                      const today = new Date();
                      const isToday = meetDate.toDateString() === today.toDateString();
                      const isPast = meetDate < today && !isToday;
                      return (
                        <div key={meet.id} style={{
                          display: 'flex', alignItems: 'center', gap: '14px',
                          padding: '14px 16px',
                          background: isToday ? 'rgba(99,102,241,0.15)' : isPast ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)',
                          border: `1px solid ${isToday ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.1)'}`,
                          borderRadius: '12px', backdropFilter: 'blur(8px)'
                        }}>
                          <div style={{ fontSize: '28px', lineHeight: 1 }}>📅</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '3px' }}>
                              {meet.title}
                              {isToday && <span style={{ marginLeft: '8px', fontSize: '11px', background: '#6366f1', color: 'white', padding: '2px 7px', borderRadius: '10px' }}>HARI INI</span>}
                              {isPast && <span style={{ marginLeft: '8px', fontSize: '11px', background: 'rgba(255,255,255,0.1)', padding: '2px 7px', borderRadius: '10px', opacity: 0.6 }}>Selesai</span>}
                            </div>
                            <div style={{ fontSize: '12px', opacity: 0.65 }}>
                              {meet.date}{meet.time ? ` • ${meet.time} WIB` : ''} • Oleh {meet.createdBy}
                            </div>
                            {meet.note && <div style={{ fontSize: '12px', opacity: 0.55, marginTop: '3px' }}>{meet.note}</div>}
                          </div>
                          {meet.link && (
                            <a href={meet.link} target="_blank" rel="noreferrer" style={{
                              padding: '8px 14px', borderRadius: '8px',
                              background: isToday ? '#6366f1' : 'rgba(255,255,255,0.1)',
                              color: 'white', textDecoration: 'none', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap'
                            }}>
                              {isToday ? 'Gabung →' : 'Link'}
                            </a>
                          )}
                          {userRole !== 'siswa' && (
                            <button
                              onClick={() => {
                                setDeletingScheduledMeet(meet);
                                setShowDeleteScheduledMeetConfirm(true);
                              }}
                              style={{
                                padding: '8px 12px', borderRadius: '8px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', cursor: 'pointer', fontSize: '12px', fontWeight: '600', marginLeft: '4px'
                              }}
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {activeChannel === 'members' && (
          <div className="classroom-feed">
            <div className="members-grid">
              {currentTeacher && (
                <div className="member-card teacher-profile-card">
                  <div className="avatar teacher-avatar-badge" style={{ padding: 0, overflow: 'hidden' }}>
                    {currentTeacher.avatar ? (
                      <img src={currentTeacher.avatar} alt={currentTeacher.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <GraduationCap size={20} />
                    )}
                  </div>
                  <div className="member-profile-copy">
                    <div className="member-profile-header">
                      <h4>{currentTeacher.name}</h4>
                      <span className="member-role-badge teacher">Guru</span>
                    </div>
                    <p>{currentTeacher.bio || 'Guru belum menambahkan deskripsi profil.'}</p>
                    <div className="member-detail-list">
                      <span>Mata pelajaran: {currentTeacher.subject || currentClass?.name || 'Belum diatur'}</span>
                      <span>Kontak: {currentTeacher.email}</span>
                      <span>Catatan: {currentTeacher.availabilityNote || 'Belum ada catatan jam kosong.'}</span>
                    </div>
                    <div className="availability-list">
                      {(currentTeacher.availability || []).length === 0 ? (
                        <span className="availability-empty">Jam kosong belum diatur guru.</span>
                      ) : (
                        currentTeacher.availability.map((slot) => (
                          <div key={slot.id} className="availability-chip">
                            {slot.day} • {slot.startTime} - {slot.endTime}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentStudents.map((student) => (
                <div key={student.id} className="member-card">
                  <div className="avatar" style={{ padding: 0, overflow: 'hidden' }}>
                    {student.avatar ? (
                      <img src={student.avatar} alt={student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      student.name[0]
                    )}
                  </div>
                  <div className="member-profile-copy">
                    <div className="member-profile-header">
                      <h4>{student.name}</h4>
                      <span className="member-role-badge">Siswa</span>
                    </div>
                    <p>{student.bio || 'Siswa ini belum menambahkan deskripsi diri.'}</p>
                    <div className="member-detail-list">
                      <span>Hobi: {student.hobbies || 'Belum diisi'}</span>
                      <span>Jurusan: {student.major || 'Belum diisi'}</span>
                      <span>Kelas: {student.className || 'Belum diisi'}</span>
                      <span>{student.nis || student.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

