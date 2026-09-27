import React, { useMemo, useState } from 'react';
import { Bell, Calendar as CalendarIcon, Clock, Bot, NotebookPen, Plus, X, Lock, ChevronDown, ChevronUp, AlertCircle, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import './RightSidebar.css';

const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const monthLabels = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

const formatSelectedDate = (dateString) => {
  if (!dateString || typeof dateString !== 'string' || !dateString.includes('-')) return 'Tanggal tidak valid';
  const parts = dateString.split('-');
  if (parts.length < 3) return 'Tanggal tidak valid';
  const [year, month, day] = parts.map(Number);
  return `${day} ${monthLabels[month - 1] || ''} ${year}`;
};

const formatDeadlineDate = (dateStr) => {
  if (!dateStr || dateStr === 'Belum diatur') return 'Belum diatur';
  
  // Parse YYYY-MM-DD HH:MM format
  const match = dateStr.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
  if (!match) return dateStr; // Return as-is if already formatted
  
  const [, year, month, day, hours, minutes] = match;
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  
  return `${parseInt(day)} ${monthNames[parseInt(month) - 1]} ${year} ${hours}:${minutes}`;
};

export default function RightSidebar() {
  const { currentUser } = useAuth();
  const {
    mapels,
    activeMapel,
    currentClass,
    currentSchedule,
    currentCalendarEvents,
    upcomingTasks,
    latestNotification,
    addCalendarEvent,
    deleteCalendarEvent,
    openTaskFromSidebar,
    openNotificationTarget,
    classSchedules,
    joinedClassIds,
    classes
  } = useAppContext();

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [eventForm, setEventForm] = useState({ title: '', detail: '', type: 'note', isPersonal: false });
  const [isScheduleExpanded, setIsScheduleExpanded] = useState(false);
  const [isTasksExpanded, setIsTasksExpanded] = useState(false);
  const [dismissedNotifBody, setDismissedNotifBody] = useState(null);
  const currentMapel = mapels.find((mapel) => mapel.id === activeMapel) || mapels[0];
  const sidebarTasks = upcomingTasks;
  const monthDate = useMemo(() => new Date(`${selectedDate}T00:00:00`), [selectedDate]);
  
  // Get today's day name in Indonesian
  const todayDayName = useMemo(() => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[new Date().getDay()];
  }, []);

  const calendarDays = useMemo(() => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ key: `empty-${i}`, muted: true, label: '' });
    }

    for (let day = 1; day <= totalDays; day += 1) {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hasEvent = currentCalendarEvents.some((event) => event.date === date);
      const isToday = date === today;
      cells.push({ key: date, label: day, date, hasEvent, isToday });
    }

    return cells;
  }, [currentCalendarEvents, monthDate]);

  const selectedDateEvents = useMemo(
    () => currentCalendarEvents.filter((event) => event.date === selectedDate),
    [currentCalendarEvents, selectedDate]
  );

  const monthEvents = useMemo(() => {
    return currentCalendarEvents.filter(event => {
      if (!event.date) return false;
      const d = new Date(event.date);
      return d.getMonth() === monthDate.getMonth() && d.getFullYear() === monthDate.getFullYear();
    });
  }, [currentCalendarEvents, monthDate]);

  // For horizontal layout, show limited notes and "Lainnya" button
  const [showAllNotes, setShowAllNotes] = useState(false);
  const displayedNotes = showAllNotes ? selectedDateEvents : selectedDateEvents.slice(0, 3);

  // Delete confirmation state
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState(null);

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;
    const result = addCalendarEvent({
      date: selectedDate,
      title: eventForm.title,
      detail: eventForm.detail,
      type: eventForm.type,
      isPersonal: eventForm.isPersonal
    });

    if (!result.success) {
      return;
    }

    setEventForm({ title: '', detail: '', type: 'note', isPersonal: false });
  };

  const handleDeleteEvent = () => {
    if (confirmDeleteEvent) {
      deleteCalendarEvent(confirmDeleteEvent.id, confirmDeleteEvent.isPersonal);
      setConfirmDeleteEvent(null);
    }
  };

  const canAddNote = currentUser?.role === 'siswa' || !!currentClass;

  return (
    <div className="right-sidebar">
      {/* Delete Confirmation Modal */}
      {confirmDeleteEvent && (
        <div className="rs-modal-overlay">
          <div className="rs-modal">
            <div className="rs-modal-header">
              <AlertCircle size={20} color="#ED4245" />
              <h3>Hapus Catatan?</h3>
            </div>
            <p>Apakah Anda yakin ingin menghapus catatan "<strong>{confirmDeleteEvent.title}</strong>"? Tindakan ini tidak dapat dibatalkan.</p>
            <div className="rs-modal-actions">
              <button className="rs-modal-btn secondary" onClick={() => setConfirmDeleteEvent(null)}>Batal</button>
              <button className="rs-modal-btn danger" onClick={handleDeleteEvent}>Hapus</button>
            </div>
          </div>
        </div>
      )}

      <div className="rs-section notification-section">
        <div className="rs-header">
          <Bell size={16} className="header-icon" />
          <h3>Pemberitahuan</h3>
          <span className="badge">{latestNotification && latestNotification.body !== dismissedNotifBody ? 1 : 0}</span>
        </div>
        {latestNotification && latestNotification.body !== dismissedNotifBody && (
          <div className="rs-card notification-card premium">
            <div className="notif-glow"></div>
            <div className="notif-header">
              <div className="notif-info">
                <div className="notif-avatar">
                  <Bot size={18} />
                </div>
                <div className="notif-title-group">
                  <span className="notif-title">{latestNotification.title || 'Informasi Baru'}</span>
                  <span className="notif-time">Baru saja</span>
                </div>
              </div>
              <button className="close-btn" type="button" onClick={(e) => {
                e.stopPropagation();
                setDismissedNotifBody(latestNotification.body);
              }}>
                <X size={14} />
              </button>
            </div>
            <div className="notif-body">
              <p>{latestNotification.body || 'Ada pembaruan baru di kelas Anda.'}</p>
            </div>
            <button className="notif-action-btn" type="button" onClick={openNotificationTarget}>
              <span>{latestNotification.action}</span>
              <ArrowRight size={14} className="action-icon" />
            </button>
          </div>
        )}
      </div>

      <div className="rs-divider"></div>

      <div className="rs-section">
        <div className="rs-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarIcon size={16} />
            <h3 style={{ margin: 0 }}>Jadwal Hari Ini ({todayDayName})</h3>
          </div>
          <button 
            onClick={() => setIsScheduleExpanded(!isScheduleExpanded)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
            title={isScheduleExpanded ? 'Tutup jadwal' : 'Lihat semua jadwal hari ini'}
          >
            {isScheduleExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
        <div className="schedules-list">
          {(() => {
            // Aggregating all relevant schedules
            let allSchedules = [];
            
            // 1. Global schedules
            if (classSchedules?.global) {
              const global = Array.isArray(classSchedules.global) ? classSchedules.global : [classSchedules.global];
              allSchedules = [...allSchedules, ...global];
            }
            
            // 2. Class specific schedules
            const relevantClassIds = currentUser?.role === 'siswa' ? joinedClassIds : classes.filter(c => c.guruId === currentUser?.id).map(c => c.id);
            
            relevantClassIds.forEach(cId => {
              if (classSchedules?.[cId]) {
                const scheds = Array.isArray(classSchedules[cId]) ? classSchedules[cId] : [classSchedules[cId]];
                allSchedules = [...allSchedules, ...scheds];
              }
            });

            // Filter for today
            const todaySchedules = allSchedules.filter(sched => {
              const todayISO = new Date().toISOString().split('T')[0];
              
              // Day-based matching (e.g. "Senin")
              if (sched.day && sched.day !== 'Belum diatur' && sched.day === todayDayName) {
                return true;
              }
              // Date-based matching (e.g. "2026-05-13")
              if (sched.date && sched.date === todayISO) {
                return true;
              }
              return false;
            });

            if (todaySchedules.length === 0) {
              return <div className="rs-empty-state">Tidak ada jadwal untuk hari ini.</div>;
            }

            // Sort by time
            todaySchedules.sort((a, b) => {
              const timeA = a.startTime || a.time || '00:00';
              const timeB = b.startTime || b.time || '00:00';
              return timeA.localeCompare(timeB);
            });

            const visibleSchedules = isScheduleExpanded ? todaySchedules : todaySchedules.slice(0, 2);

            return (
              <div className={`schedules-container ${isScheduleExpanded ? 'expanded' : ''}`}>
                {visibleSchedules.map((sched, idx) => (
                  <div key={sched.id || idx} className="rs-card schedule-card">
                    <div className="schedule-header">
                      <strong>{sched.title || sched.day}</strong>
                      <span className="time-badge">{sched.startTime || sched.time}</span>
                    </div>
                    {sched.location && <div className="schedule-meta"><Clock size={12} /> <span>{sched.location}</span></div>}
                    {isScheduleExpanded && sched.note && <p className="schedule-note">{sched.note}</p>}
                  </div>
                ))}
                {!isScheduleExpanded && todaySchedules.length > 2 && (
                  <button className="expand-hint-btn" onClick={() => setIsScheduleExpanded(true)}>
                    +{todaySchedules.length - 2} jadwal lainnya
                  </button>
                )}
              </div>
            );
          })()}
        </div>
      </div>

      {currentUser?.role === 'siswa' && (
        <>
          <div className="rs-divider"></div>
          <div className="rs-section">
            <div className="rs-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} />
                <h3 style={{ margin: 0 }}>Tugas Mendatang</h3>
              </div>
              <button 
                onClick={() => setIsTasksExpanded(!isTasksExpanded)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                title={isTasksExpanded ? 'Tutup daftar tugas' : 'Lihat semua tugas'}
              >
                {isTasksExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
            <div className="task-list">
              {sidebarTasks.length === 0 ? (
                <div className="task-item">
                  <div className="task-info">
                    <h4>Belum ada tugas</h4>
                    <span>Tugas dari classroom akan muncul di sini</span>
                  </div>
                </div>
              ) : (
                <>
                  {(isTasksExpanded ? sidebarTasks : sidebarTasks.slice(0, 1)).map((task, index) => (
                    <div key={task.id} className="task-item" onClick={() => openTaskFromSidebar(task.classId)}>
                      <div className="task-color" style={{ backgroundColor: index % 2 === 0 ? '#ED4245' : '#5865F2' }}></div>
                      <div className="task-info">
                        <h4>{task.title}</h4>
                        <span>{task.className} • {task.dueDate === 'Belum diatur' ? 'Deadline belum diatur' : `Deadline ${formatDeadlineDate(task.dueDate)}`}</span>
                        {task.isOverdue && (
                          <span className="overdue-badge">Terlambat</span>
                        )}
                      </div>
                    </div>
                  ))}
                  {!isTasksExpanded && sidebarTasks.length > 1 && (
                    <div className="schedule-more-indicator" style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                      + {sidebarTasks.length - 1} tugas lainnya
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      <div className="rs-divider"></div>

      <div className="rs-section">
        <div className="rs-header">
          <NotebookPen size={16} />
          <h3>Kalender & Catatan</h3>
        </div>
        <div className="rs-card rs-calendar-card">
          <div className="rs-calendar-head">
            <div>
              <strong>{monthLabels[monthDate.getMonth()]} {monthDate.getFullYear()}</strong>
              <p>{currentClass?.name || (currentUser?.role === 'siswa' ? 'Catatan Pribadi' : 'Pilih kelas untuk menaruh catatan')}</p>
            </div>
            <span className="calendar-count">{monthEvents.length} catatan</span>
          </div>

          <div className="calendar-grid">
            {dayLabels.map((label) => (
              <div key={label} className="cal-day header">{label}</div>
            ))}
            {calendarDays.map((day) => (
              <button
                key={day.key}
                type="button"
                className={`cal-day ${day.muted ? 'muted' : ''} ${day.date === selectedDate ? 'active' : ''} ${day.isToday ? 'today' : ''} ${day.hasEvent ? 'has-event' : ''}`}
                onClick={() => day.date && setSelectedDate(day.date)}
                disabled={!day.date}
              >
                {day.label}
              </button>
            ))}
          </div>

          <div className="selected-date-panel">
            <div className="selected-date-copy">
              <strong>{formatSelectedDate(selectedDate)}</strong>
              <span>{selectedDateEvents.length} item</span>
            </div>

            <div className="calendar-note-list">
              {selectedDateEvents.length === 0 ? (
                <div className="calendar-empty-note">
                  <p>Belum ada note di tanggal ini.</p>
                </div>
              ) : (
                <>
                  <div className="calendar-notes-vertical">
                    {displayedNotes.map((event) => {
                      const canDelete = event.isPersonal || currentUser?.role === 'guru';
                      return (
                        <div key={event.id} className={`calendar-note-card ${event.type} ${event.isPersonal ? 'personal' : ''}`}>
                          <div className="calendar-note-card-header">
                            <div className="calendar-note-type">
                              {event.isPersonal && <Lock size={9} style={{marginRight: 4}} />}
                              {event.type === 'task' ? 'Agenda' : event.type === 'schedule' ? 'Jadwal' : event.type === 'meet' ? 'Meeting' : 'Note'}
                              {event.isPersonal && ' • Pribadi'}
                            </div>
                            {canDelete && (
                              <button 
                                className="delete-note-btn" 
                                onClick={() => setConfirmDeleteEvent(event)}
                                title="Hapus catatan"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                          <h4>{event.title}</h4>
                          <p>{event.detail || 'Tanpa detail tambahan.'}</p>
                          <div className="calendar-note-footer">
                            <div className="note-author">
                              <Plus size={10} />
                              <span>{event.isPersonal ? 'Oleh Anda' : event.createdBy}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {selectedDateEvents.length > 3 && (
                    <button 
                      className="calendar-more-btn"
                      onClick={() => setShowAllNotes(!showAllNotes)}
                    >
                      {showAllNotes ? 'Tampilkan Lebih Sedikit' : 'Lihat Semua Catatan'}
                    </button>
                  )}
                </>
              )}
            </div>

            {canAddNote && (
              <form className="calendar-note-form" onSubmit={handleAddEvent}>
                <div className="calendar-form-head">
                  <strong>Tambah catatan baru</strong>
                  {currentUser?.role === 'siswa' ? (
                    <span className="personal-note-hint"><Lock size={10} /> Disimpan sebagai catatan pribadi</span>
                  ) : (
                    <span>Buat agenda untuk seluruh kelas</span>
                  )}
                </div>
                <div className="calendar-form-row">
                  {currentUser?.role === 'guru' && (
                    <select
                      className="note-scope-select"
                      value={eventForm.isPersonal ? 'personal' : 'class'}
                      onChange={(e) => setEventForm({ ...eventForm, isPersonal: e.target.value === 'personal' })}
                    >
                      <option value="class">Untuk Kelas</option>
                      <option value="personal">Pribadi</option>
                    </select>
                  )}
                  {currentUser?.role === 'guru' && !eventForm.isPersonal && (
                    <select
                      className="note-type-select"
                      value={eventForm.type}
                      onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })}
                    >
                      <option value="note">Note</option>
                      <option value="task">Agenda</option>
                    </select>
                  )}
                </div>
                <input
                  type="text"
                  placeholder={currentUser?.role === 'siswa' ? 'Apa yang ingin dicatat?' : 'Judul agenda...'}
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                />
                <textarea
                  placeholder="Tambahkan detail (opsional)"
                  value={eventForm.detail}
                  onChange={(e) => setEventForm({ ...eventForm, detail: e.target.value })}
                />
                <button type="submit" className="calendar-add-btn">
                  <Plus size={16} />
                  <span>{currentUser?.role === 'siswa' || eventForm.isPersonal ? 'Simpan Pribadi' : 'Simpan ke Kelas'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
