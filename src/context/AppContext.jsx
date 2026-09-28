import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const readFileToBase64 = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const AppContext = createContext();

const classThemes = [
  { color: '#5865F2', icon: '📐' },
  { color: '#ED4245', icon: '💻' },
  { color: '#FEE75C', icon: '📚' },
  { color: '#57F287', icon: '🧪' },
  { color: '#00C6FF', icon: '🤖' },
];

const initialClasses = [
  { id: 1, name: 'Matematika', description: 'Kelas Matematika tahun 2026', guruId: 2, guruName: 'Pak Guru' },
  { id: 2, name: 'Pemrograman', description: 'Belajar logika dan web development', guruId: 2, guruName: 'Pak Guru' },
  { id: 3, name: 'Sejarah', description: 'Pembelajaran sejarah Indonesia', guruId: 2, guruName: 'Pak Guru' }
];

const initialStudentClasses = {
  3: [1, 2, 3]
};

const initialPosts = {
  1: [
    {
      id: 101,
      type: 'assignment',
      title: 'Latihan Aljabar',
      content: 'Kerjakan 10 soal aljabar dasar dan kumpulkan sebelum pertemuan berikutnya.',
      authorId: 2,
      authorName: 'Pak Guru',
      createdAt: '27 April 2026 08:00',
      dueDate: '28 April 2026 23:59'
    }
  ],
  2: [
    {
      id: 201,
      type: 'announcement',
      title: 'Mulai Proyek Mini App',
      content: 'Minggu ini kita mulai membuat mini aplikasi React. Siapkan editor dan browser.',
      authorId: 2,
      authorName: 'Pak Guru',
      createdAt: '27 April 2026 09:15'
    }
  ],
  3: [
    {
      id: 301,
      type: 'assignment',
      title: 'Ringkasan Tokoh Nasional',
      content: 'Buat ringkasan satu halaman tentang tokoh nasional pilihanmu.',
      authorId: 2,
      authorName: 'Pak Guru',
      createdAt: '27 April 2026 10:00',
      dueDate: '30 April 2026 18:00'
    }
  ]
};

const initialMessages = {
  1: [
    { id: 1001, authorId: 3, authorName: 'Siswa Satu', authorRole: 'siswa', message: 'Pak, apakah soal nomor 5 perlu langkah lengkap?', createdAt: 'Hari ini 10:23' },
    { id: 1002, authorId: 2, authorName: 'Pak Guru', authorRole: 'guru', message: 'Iya, tuliskan langkahnya supaya mudah dicek.', createdAt: 'Hari ini 10:25' }
  ],
  2: [
    { id: 2001, authorId: 2, authorName: 'Pak Guru', authorRole: 'guru', message: 'Silakan cek materi React di classroom sebelum praktik.', createdAt: 'Hari ini 09:40' }
  ],
  3: [
    { id: 3001, authorId: 3, authorName: 'Siswa Satu', authorRole: 'siswa', message: 'Saya mau pilih tema sejarah kemerdekaan, boleh ya?', createdAt: 'Hari ini 11:00' }
  ]
};

const initialSchedules = {
  1: [
    {
      id: 'schedule-1-1',
      day: 'Senin',
      startTime: '08:00',
      endTime: '09:40',
      time: '08:00 - 09:40 WIB',
      location: 'Ruang A1',
      note: 'Fokus latihan aljabar dan diskusi soal.',
      title: 'Jadwal Matematika',
      createdAt: '2026-04-27T08:00:00'
    }
  ],
  2: [
    {
      id: 'schedule-2-1',
      day: 'Rabu',
      startTime: '10:00',
      endTime: '11:40',
      time: '10:00 - 11:40 WIB',
      location: 'Lab Komputer 2',
      note: 'Praktik React dasar dan struktur komponen.',
      title: 'Jadwal Pemrograman',
      createdAt: '2026-04-27T10:00:00'
    }
  ],
  3: [
    {
      id: 'schedule-3-1',
      day: 'Jumat',
      startTime: '13:00',
      endTime: '14:40',
      time: '13:00 - 14:40 WIB',
      location: 'Ruang C3',
      note: 'Diskusi tokoh nasional dan presentasi singkat.',
      title: 'Jadwal Sejarah',
      createdAt: '2026-04-27T13:00:00'
    }
  ]
};

const initialMeets = {
  1: { isLive: false, startedBy: '', startedAt: '', link: '', note: 'Belum ada video meet aktif.' },
  2: { isLive: false, startedBy: '', startedAt: '', link: '', note: 'Belum ada video meet aktif.' },
  3: { isLive: false, startedBy: '', startedAt: '', link: '', note: 'Belum ada video meet aktif.' }
};

const initialAiChats = {
  1: [
    { id: 1, sender: 'ai', text: 'Halo! Saya Wibsqi AI, asisten pribadimu. Saya siap membantumu kapan saja dan di mana saja. Ada yang bisa saya bantu hari ini?', createdAt: 'Hari ini 08:00' }
  ],
  2: [
    { id: 2, sender: 'ai', text: 'Halo! Saya Wibsqi AI, asisten pribadimu. Saya siap membantumu kapan saja dan di mana saja. Ada yang bisa saya bantu hari ini?', createdAt: 'Hari ini 08:00' }
  ],
  3: [
    { id: 3, sender: 'ai', text: 'Halo! Saya Wibsqi AI, asisten pribadimu. Saya siap membantumu kapan saja dan di mana saja. Ada yang bisa saya bantu hari ini?', createdAt: 'Hari ini 08:00' }
  ]
};

const initialSubmissions = {
  1: {
    101: { // Latihan Aljabar task
      3: { // Siswa Satu (id=3)
        text: 'Berikut jawaban soal 1-10. Soal 5: x = (b ± sqrt(b² - 4ac))/(2a)',
        files: [
          { name: 'soal_aljabar.pdf', size: 123456, type: 'application/pdf', mime: 'pdf', content: 'data:application/pdf;base64,...' }
        ],
        submittedAt: '27 April 2026 16:30',
        status: 'submitted',
        isLate: false,
        feedback: ''
      }
    }
  },
  3: {
    301: { // Ringkasan Tokoh task
      3: {
        text: 'Ringkasan Soekarno: Proklamator kemerdekaan Indonesia...',
        files: [],
        submittedAt: '27 April 2026 17:15',
        status: 'submitted',
        isLate: false,
        feedback: 'Bagus! Tambahkan lebih banyak referensi sumber.'
      }
    }
  }
};

const initialCalendarEvents = {
  1: [
    {
      id: 501,
      title: 'Catatan latihan aljabar',
      detail: 'Review rumus persamaan linear dan siapkan pertanyaan untuk diskusi kelas.',
      date: '2026-04-28',
      createdBy: 'Pak Guru',
      type: 'note'
    }
  ],
  2: [
    {
      id: 601,
      title: 'Mini app checkpoint',
      detail: 'Pastikan struktur komponen dan routing sudah rapi sebelum sesi live coding.',
      date: '2026-04-29',
      createdBy: 'Pak Guru',
      type: 'task'
    }
  ],
  3: []
};

const channels = [
  { id: 'classroom', name: 'Classroom', icon: 'Library' },
  { id: 'chat', name: 'Chat Kelas', icon: 'MessageSquare' },
  { id: 'members', name: 'Peserta Kelas', icon: 'Users' },
  { id: 'meet', name: 'Video Meet', icon: 'Video' }
];

const makeTimestamp = () =>
  new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

const generateRandomMeetLink = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  const r = (n) => Array(n).fill(0).map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `https://meet.google.com/${r(3)}-${r(4)}-${r(3)}`;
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

const ensureClassBucket = (state, classId, fallback) => ({
  ...state,
  [classId]: state[classId] || fallback
});

const normalizeText = (value) => value.toLowerCase().trim();

const containsAny = (text, keywords) => keywords.some(keyword => text.includes(keyword));

const getClassExpertise = (className = '') => {
  const normalizedName = normalizeText(className);

  if (normalizedName.includes('matematika')) {
    return {
      focus: 'pemahaman konsep, langkah pengerjaan, dan pengecekan hasil',
      tips: [
        'Tulis apa yang diketahui dan yang ditanya.',
        'Gunakan langkah perhitungan berurutan, jangan lompat ke hasil akhir.',
        'Cek kembali hasil substitusi atau operasi hitung terakhir.'
      ]
    };
  }

  if (normalizedName.includes('program')) {
    return {
      focus: 'logika, struktur kode, dan debugging bertahap',
      tips: [
        'Pecah masalah menjadi input, proses, lalu output.',
        'Cek nama variabel, alur komponen, dan data yang dipassing.',
        'Uji satu bagian kecil dulu sebelum menggabungkan semuanya.'
      ]
    };
  }

  if (normalizedName.includes('sejarah')) {
    return {
      focus: 'kronologi, tokoh, sebab-akibat, dan ringkasan inti',
      tips: [
        'Susun peristiwa berdasarkan urutan waktu.',
        'Tandai tokoh penting dan perannya.',
        'Hubungkan penyebab peristiwa dengan dampaknya.'
      ]
    };
  }

  return {
    focus: 'pemahaman inti materi, latihan bertahap, dan diskusi aktif',
    tips: [
      'Mulai dari konsep paling dasar.',
      'Catat istilah penting dan contoh penggunaannya.',
      'Latih pemahaman dengan menjelaskan ulang memakai bahasamu sendiri.'
    ]
  };
};

const generatePrompt = ({
  question,
  currentClass,
  currentPosts,
  currentSchedule,
  currentMeet,
  currentStudents,
  currentMessages,
  previousAiMessages,
  currentUser,
  userNotes = []
}) => {
  const expertise = getClassExpertise(currentClass?.name);
  const assignments = currentPosts.filter(post => post.type === 'assignment');
  const announcements = currentPosts.filter(post => post.type === 'announcement');
  const studentCount = currentStudents.length;

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeFormatted = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const notesText = userNotes.length > 0
    ? `Daftar Catatan Pribadi:\n${userNotes.map((n, i) => `${i + 1}. ${n}`).join('\n')}`
    : 'Belum ada catatan pribadi.';

  const assignmentsText = assignments.length > 0
    ? assignments.map(a => `- ${a.title} (Deadline: ${a.dueDate || 'Belum diatur'})`).join('\n')
    : 'Tidak ada tugas aktif.';

  const announcementsText = announcements.length > 0
    ? announcements.map(a => `- ${a.title} (${a.createdAt})`).join('\n')
    : 'Tidak ada pengumuman terbaru.';

  let systemContext = `Anda adalah Wibsqi AI, asisten virtual cerdas yang terintegrasi penuh ke platform Wibsqi. 
Waktu Sekarang: ${dateFormatted}, pukul ${timeFormatted}.

KEPRIBADIAN:
- Ramah, profesional, dan sangat membantu.
- Gunakan bahasa Indonesia yang natural dan santun.
- Fokus pada membantu keberhasilan akademik pengguna.

KEMAMPUAN KHUSUS (Tindakan):
Anda bisa memanipulasi kalender dan catatan pengguna dengan menyisipkan perintah khusus di AKHIR jawaban Anda.
1. Tambah ke Kalender: Gunakan format [ADD_CALENDAR|YYYY-MM-DD|Judul|Detail]
   - Gunakan format tanggal YYYY-MM-DD.
   - Contoh: "Tentu, saya sudah menjadwalkan belajar aljabar besok. [ADD_CALENDAR|2026-04-28|Belajar Aljabar|Persiapan untuk kuis matematika]"
2. Tambah Catatan: Gunakan format [ADD_NOTE|Isi Catatan]
   - Contoh: "Catatan penting Anda sudah saya simpan. [ADD_NOTE|Rumus aljabar: x = -b/a]"
3. Mulai Meeting: Gunakan format [START_MEET|Catatan]
   - Hanya berlaku jika pengguna adalah GURU.
   - Contoh: "Baik, saya buka sesi meet sekarang. [START_MEET|Diskusi materi aljabar]"
4. Jadwalkan Meeting: Gunakan format [SCHEDULE_MEET|YYYY-MM-DD|Jam|Judul]
   - Hanya berlaku jika pengguna adalah GURU.
   - Contoh: "Meeting koordinasi sudah saya jadwalkan. [SCHEDULE_MEET|2026-05-15|10:00|Rapat Proyek]"
5. Tambah Jadwal Kelas: Gunakan format [ADD_SCHEDULE|Hari|JamMulai|JamSelesai|Judul|Lokasi|Catatan]
   - Hanya berlaku jika pengguna adalah GURU.
   - Lokasi dan catatan bersifat opsional.
   - Contoh: "Jadwal pemantapan sudah saya tambahkan. [ADD_SCHEDULE|Rabu|09:00|11:00|Latihan Soal Matematika|Lab Komputer|Bawa kalkulator]"
6. Akhiri Meeting: Gunakan format [END_MEET]
   - Hanya berlaku jika pengguna adalah GURU.
   - Contoh: "Baik, meeting saya akhiri. [END_MEET]"

INFORMASI PENGGUNA:
- Nama: ${currentUser.name}
- Peran: ${currentUser.role}

KONTEKS DATA (Gunakan ini untuk menjawab):
${notesText}

DATA KELAS AKTIF:
`;

  if (currentClass) {
    systemContext += `- Nama Kelas: ${currentClass.name}
- Mata Pelajaran: ${currentClass.name} (Fokus: ${expertise.focus})
- Tips Belajar: ${expertise.tips.join(', ')}
- Jadwal Rutin: ${currentSchedule?.day || 'Belum diatur'} pukul ${currentSchedule?.time || 'Belum diatur'} di ${currentSchedule?.location || 'Belum diatur'}.
- Video Meet: ${currentMeet?.isLive ? 'SEDANG BERLANGSUNG (Mulai: ' + currentMeet.startedAt + ' oleh ' + currentMeet.startedBy + ')' : 'Tidak ada sesi aktif saat ini.'}

DAFTAR TUGAS DI KELAS INI:
${assignmentsText}

DAFTAR PENGUMUMAN DI KELAS INI:
${announcementsText}

JUMLAH SISWA: ${studentCount} orang.
`;
  } else {
    systemContext += 'Pengguna belum masuk ke dalam kelas spesifik. Berikan bantuan umum tentang platform Wibsqi.';
  }

  systemContext += `\nInstruksi Tambahan:
Jika pengguna bertanya tentang tugas, jelaskan tugas terbaru. Jika bertanya jadwal, berikan info jadwal. Jika bertanya materi, gunakan keahlian fokus di atas. Jangan mengarang informasi kelas yang tidak ada di konteks.`;

  return systemContext;
};

export const AppProvider = ({ children }) => {
  const { currentUser, users } = useAuth();
  const [userRole, setUserRole] = useState(currentUser?.role ?? null);
  const [activeMapel, setActiveMapel] = useState('home');
  const [activeChannel, setActiveChannel] = useState('classroom');
  const [homeView, setHomeView] = useState('classes');

  // Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Global AI State
  const [aiState, setAiState] = useState('idle'); // 'idle', 'responding', 'speaking'
  const [isGlobalAiOpen, setIsGlobalAiOpen] = useState(false);
  const defaultChat = [
    { id: 1, sender: 'ai', text: 'Halo! Saya Wibsqi AI Assistant yang siap membantu Anda di mana saja.', createdAt: makeTimestamp() }
  ];

  const [globalAiChat, setGlobalAiChat] = useState(defaultChat);

  // Per-user Global AI Chat Persistence
  useEffect(() => {
    if (currentUser?.id) {
      const saved = localStorage.getItem(`wibsqi_global_ai_chat_${currentUser.id}`);
      if (saved) {
        setGlobalAiChat(JSON.parse(saved));
      } else {
        const legacy = localStorage.getItem('wibsqi_global_ai_chat');
        setGlobalAiChat(legacy ? JSON.parse(legacy) : defaultChat);
      }
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser?.id) {
      localStorage.setItem(`wibsqi_global_ai_chat_${currentUser.id}`, JSON.stringify(globalAiChat));
    }
  }, [globalAiChat, currentUser?.id]);
  const defaultPersona = {
    idleImage: 'https://api.dicebear.com/7.x/bottts/svg?seed=idle',
    respondingImage: 'https://api.dicebear.com/7.x/bottts/svg?seed=thinking&eyes=bulging',
    speakingImage: 'https://api.dicebear.com/9.x/bottts/svg?seed=Zoie',
    respondingAudio: '',
    speakingAudio: '',
    voiceUri: '',
    pitch: 1,
    rate: 1
  };

  const [aiPersona, setAiPersona] = useState(defaultPersona);

  // Per-user AI Persona Persistence
  useEffect(() => {
    if (currentUser?.id) {
      const saved = localStorage.getItem(`wibsqi_ai_persona_${currentUser.id}`);
      if (saved) {
        setAiPersona(JSON.parse(saved));
      } else {
        const legacy = localStorage.getItem('wibsqi_ai_persona');
        setAiPersona(legacy ? JSON.parse(legacy) : defaultPersona);
      }
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser?.id) {
      localStorage.setItem(`wibsqi_ai_persona_${currentUser.id}`, JSON.stringify(aiPersona));
    }
  }, [aiPersona, currentUser?.id]);

  const [classes, setClasses] = useState(() => {
    const saved = localStorage.getItem('wibsqi_classes');
    return saved ? JSON.parse(saved) : initialClasses;
  });
  const [studentClasses, setStudentClasses] = useState(() => JSON.parse(localStorage.getItem('wibsqi_student_classes') || '{}'));
  const [localAnnouncements, setLocalAnnouncements] = useState(() => JSON.parse(localStorage.getItem('wibsqi_meet_announcements') || '[]'));

  const [classPosts, setClassPosts] = useState(() => {
    const saved = localStorage.getItem('wibsqi_class_posts');
    return saved ? JSON.parse(saved) : initialPosts;
  });
  const [classMessages, setClassMessages] = useState(() => {
    const saved = localStorage.getItem('wibsqi_class_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });
  const [classSchedules, setClassSchedules] = useState(() => {
    const saved = localStorage.getItem('wibsqi_class_schedules');
    return saved ? JSON.parse(saved) : initialSchedules;
  });
  const [classMeets, setClassMeets] = useState(() => {
    const saved = localStorage.getItem('wibsqi_class_meets');
    return saved ? JSON.parse(saved) : initialMeets;
  });
  const [aiChats, setAiChats] = useState(() => {
    const saved = localStorage.getItem('wibsqi_ai_chats');
    return saved ? JSON.parse(saved) : initialAiChats;
  });
  const [classSubmissions, setClassSubmissions] = useState(() => {
    const saved = localStorage.getItem('wibsqi_class_submissions');
    return saved ? JSON.parse(saved) : initialSubmissions;
  });
  const [calendarEvents, setCalendarEvents] = useState(() => {
    const saved = localStorage.getItem('wibsqi_calendar_events');
    return saved ? JSON.parse(saved) : initialCalendarEvents;
  });
  const [scheduledMeets, setScheduledMeets] = useState(() => {
    const saved = localStorage.getItem('wibsqi_scheduled_meets');
    return saved ? JSON.parse(saved) : {};
  });
  const [userNotes, setUserNotes] = useState([]);

  // Per-user Notes Persistence
  useEffect(() => {
    if (currentUser?.id) {
      const saved = localStorage.getItem(`wibsqi_user_notes_${currentUser.id}`);
      setUserNotes(saved ? JSON.parse(saved) : []);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser?.id) {
      localStorage.setItem(`wibsqi_user_notes_${currentUser.id}`, JSON.stringify(userNotes));
    }
  }, [userNotes, currentUser?.id]);
  const [personalCalendarNotes, setPersonalCalendarNotes] = useState(() => {
    const saved = localStorage.getItem('wibsqi_personal_calendar_notes');
    return saved ? JSON.parse(saved) : {};
  });
  const [aiAlerts, setAiAlerts] = useState([]);
  const [dismissedAlertIds, setDismissedAlertIds] = useState([]);

  // Per-user Alerts Persistence
  useEffect(() => {
    if (currentUser?.id) {
      const savedAlerts = localStorage.getItem(`wibsqi_ai_alerts_${currentUser.id}`);
      const savedDismissed = localStorage.getItem(`wibsqi_dismissed_alerts_${currentUser.id}`);
      setAiAlerts(savedAlerts ? JSON.parse(savedAlerts) : []);
      setDismissedAlertIds(savedDismissed ? JSON.parse(savedDismissed) : []);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser?.id) {
      localStorage.setItem(`wibsqi_ai_alerts_${currentUser.id}`, JSON.stringify(aiAlerts));
    }
  }, [aiAlerts, currentUser?.id]);

  useEffect(() => {
    if (currentUser?.id) {
      localStorage.setItem(`wibsqi_dismissed_alerts_${currentUser.id}`, JSON.stringify(dismissedAlertIds));
    }
  }, [dismissedAlertIds, currentUser?.id]);
  const [pinnedPosts, setPinnedPosts] = useState(() => {
    const saved = localStorage.getItem('wibsqi_pinned_posts');
    return saved ? JSON.parse(saved) : {};
  });
  const [starredPosts, setStarredPosts] = useState(() => {
    const saved = localStorage.getItem('wibsqi_starred_posts');
    return saved ? JSON.parse(saved) : [];
  });

  // Track instant meet live status to detect changes across ALL classes
  const instantMeetLiveStateRef = useRef({});

  useEffect(() => {
    setUserRole(currentUser?.role ?? null);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('wibsqi_classes', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('wibsqi_student_classes', JSON.stringify(studentClasses));
  }, [studentClasses]);

  useEffect(() => {
    const json = JSON.stringify(localAnnouncements);
    if (localStorage.getItem('wibsqi_meet_announcements') !== json) {
      localStorage.setItem('wibsqi_meet_announcements', json);
    }
  }, [localAnnouncements]);

  // Unified storage sync listener
  useEffect(() => {
    const handleStorageChange = (e) => {
      try {
        if (!e.newValue) return;
        const data = JSON.parse(e.newValue);

        switch (e.key) {
          case 'wibsqi_meet_announcements':
            if (JSON.stringify(data) !== JSON.stringify(localAnnouncements)) setLocalAnnouncements(data);
            break;
          case 'wibsqi_class_posts':
            if (JSON.stringify(data) !== JSON.stringify(classPosts)) setClassPosts(data);
            break;
          case 'wibsqi_class_messages':
            if (JSON.stringify(data) !== JSON.stringify(classMessages)) setClassMessages(data);
            break;
          case 'wibsqi_student_classes':
            if (JSON.stringify(data) !== JSON.stringify(studentClasses)) setStudentClasses(data);
            break;
          case 'wibsqi_classes':
            if (JSON.stringify(data) !== JSON.stringify(classes)) setClasses(data);
            break;
          case 'wibsqi_class_schedules':
            if (JSON.stringify(data) !== JSON.stringify(classSchedules)) setClassSchedules(data);
            break;
          case 'wibsqi_class_meets':
            if (JSON.stringify(data) !== JSON.stringify(classMeets)) setClassMeets(data);
            break;
          case 'wibsqi_scheduled_meets':
            if (JSON.stringify(data) !== JSON.stringify(scheduledMeets)) setScheduledMeets(data);
            break;
        }

        // Handle per-user specific keys for cross-tab sync
        if (currentUser?.id) {
          if (e.key === `wibsqi_ai_persona_${currentUser.id}`) {
            if (JSON.stringify(data) !== JSON.stringify(aiPersona)) setAiPersona(data);
          } else if (e.key === `wibsqi_global_ai_chat_${currentUser.id}`) {
            if (JSON.stringify(data) !== JSON.stringify(globalAiChat)) setGlobalAiChat(data);
          } else if (e.key === `wibsqi_ai_alerts_${currentUser.id}`) {
            if (JSON.stringify(data) !== JSON.stringify(aiAlerts)) setAiAlerts(data);
          } else if (e.key === `wibsqi_user_notes_${currentUser.id}`) {
            if (JSON.stringify(data) !== JSON.stringify(userNotes)) setUserNotes(data);
          } else if (e.key === `wibsqi_dismissed_alerts_${currentUser.id}`) {
            if (JSON.stringify(data) !== JSON.stringify(dismissedAlertIds)) setDismissedAlertIds(data);
          }
        }
      } catch (err) {
        console.error('Storage sync error:', err);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [localAnnouncements, classPosts, classMessages, studentClasses, classes, classSchedules, classMeets, scheduledMeets, aiAlerts, aiPersona, globalAiChat, userNotes, dismissedAlertIds, currentUser?.id]);

  useEffect(() => {
    try {
      const postsString = JSON.stringify(classPosts);
      if (postsString.length > 6 * 1024 * 1024) { // 6MB limit, more lenient
        console.warn('classPosts too large for localStorage, trimming oldest posts - prefer content thumbnails in future');
        const trimmedPosts = Object.fromEntries(
          Object.entries(classPosts)
            .map(([id, posts]) => [id, posts.slice(0, 50)]) // Keep latest 50 per class
        );
        localStorage.setItem('wibsqi_class_posts', JSON.stringify(trimmedPosts));
      } else {
        localStorage.setItem('wibsqi_class_posts', postsString);
      }
    } catch (e) {
      console.error('localStorage quota exceeded for classPosts:', e);
    }
  }, [classPosts]);


  useEffect(() => {
    localStorage.setItem('wibsqi_class_messages', JSON.stringify(classMessages));
  }, [classMessages]);

  useEffect(() => {
    localStorage.setItem('wibsqi_class_schedules', JSON.stringify(classSchedules));
  }, [classSchedules]);

  useEffect(() => {
    localStorage.setItem('wibsqi_class_meets', JSON.stringify(classMeets));
  }, [classMeets]);


  useEffect(() => {
    localStorage.setItem('wibsqi_ai_chats', JSON.stringify(aiChats));
  }, [aiChats]);

  useEffect(() => {
    localStorage.setItem('wibsqi_global_ai_chat', JSON.stringify(globalAiChat));
  }, [globalAiChat]);

  useEffect(() => {
    localStorage.setItem('wibsqi_user_notes', JSON.stringify(userNotes));
  }, [userNotes]);

  useEffect(() => {
    localStorage.setItem('wibsqi_personal_calendar_notes', JSON.stringify(personalCalendarNotes));
  }, [personalCalendarNotes]);

  useEffect(() => {
    localStorage.setItem('wibsqi_dismissed_alerts', JSON.stringify(dismissedAlertIds));
  }, [dismissedAlertIds]);

  useEffect(() => {
    localStorage.setItem('wibsqi_scheduled_meets', JSON.stringify(scheduledMeets));
  }, [scheduledMeets]);

  useEffect(() => {
    localStorage.setItem('wibsqi_pinned_posts', JSON.stringify(pinnedPosts));
  }, [pinnedPosts]);

  useEffect(() => {
    localStorage.setItem('wibsqi_starred_posts', JSON.stringify(starredPosts));
  }, [starredPosts]);

  useEffect(() => {
    try {
      const subsString = JSON.stringify(classSubmissions);
      if (subsString.length > 2 * 1024 * 1024) { // 2MB limit
        console.warn('classSubmissions too large, trimming');
        const trimmedSubs = Object.fromEntries(
          Object.entries(classSubmissions).map(([classId, tasks]) => [
            classId,
            Object.fromEntries(
              Object.entries(tasks).map(([taskId, subs]) => [
                taskId,
                Object.fromEntries(
                  Object.entries(subs).slice(0, 10) // Latest 10 submissions per task
                )
              ])
            )
          ])
        );
        localStorage.setItem('wibsqi_class_submissions', JSON.stringify(trimmedSubs));
      } else {
        localStorage.setItem('wibsqi_class_submissions', subsString);
      }
    } catch (e) {
      console.error('localStorage quota exceeded for classSubmissions:', e);
    }
  }, [classSubmissions]);


  useEffect(() => {
    localStorage.setItem('wibsqi_calendar_events', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  useEffect(() => {
    try {
      localStorage.setItem('wibsqi_ai_persona', JSON.stringify(aiPersona));
    } catch (e) {
      console.error('Failed to save AI Persona to localStorage. File might be too large.', e);
      // We don't alert here to avoid spamming the user, but it prevents the crash
    }
  }, [aiPersona]);

  const parseDate = (dateStr) => {
    if (!dateStr || dateStr === 'Belum diatur') return new Date(NaN);

    // Handle Indonesian locale dates like '27 April 2026 16:30'
    const months = {
      'januari': 0, 'februari': 1, 'maret': 2, 'april': 3, 'mei': 4, 'juni': 5,
      'juli': 6, 'agustus': 7, 'september': 8, 'oktober': 9, 'november': 10, 'desember': 11
    };

    const normalized = dateStr.toLowerCase().replace(/pukul /g, '').trim();

    // Try Indonesian format first: "27 April 2026 16:30"
    const indonesianMatch = normalized.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})\s+(\d{1,2}):(\d{2})/);
    if (indonesianMatch) {
      const [, day, monthStr, year, hour, minute] = indonesianMatch;
      const month = months[monthStr];
      if (month !== undefined) {
        return new Date(year, month, parseInt(day, 10), parseInt(hour, 10), parseInt(minute, 10));
      }
    }

    // Try ISO format: "2026-04-27 16:30"
    const isoMatch = dateStr.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})/);
    if (isoMatch) {
      const [, year, month, day, hour, minute] = isoMatch;
      return new Date(year, parseInt(month) - 1, parseInt(day, 10), parseInt(hour, 10), parseInt(minute, 10));
    }

    // Fallback to default Date constructor
    return new Date(dateStr);
  };

  const formatDeadlineDate = (dueDateStr) => {
    if (!dueDateStr || dueDateStr === 'Belum diatur') return 'Belum diatur';

    const due = parseDate(dueDateStr);
    if (isNaN(due.getTime())) return dueDateStr;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDateOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());

    // Calculate difference in days
    const diffDays = Math.ceil((dueDateOnly - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return 'Terlambat';
    } else if (diffDays === 0) {
      return 'hari ini';
    } else if (diffDays === 1) {
      return 'besok';
    } else {
      return `${diffDays} hari lagi`;
    }
  };

  const dismissAlert = useCallback((id) => {
    setDismissedAlertIds(prev => {
      const next = [...new Set([...prev, id])];
      if (currentUser?.id) {
        localStorage.setItem(`wibsqi_dismissed_alerts_${currentUser.id}`, JSON.stringify(next));
      }
      return next;
    });
    // Also remove from aiAlerts state immediately for responsiveness
    setAiAlerts(prev => prev.filter(a => a.id !== id));
  }, [currentUser?.id]);

  const isSubmissionLate = (dueDateStr, submittedAtStr) => {
    if (!dueDateStr || dueDateStr === 'Belum diatur') return false;
    const due = parseDate(dueDateStr);
    const sub = parseDate(submittedAtStr);
    if (isNaN(due.getTime()) || isNaN(sub.getTime())) return false;
    return sub > due;
  };

  const joinedClassIds = useMemo(() => {
    if (currentUser?.role !== 'siswa') {
      return [];
    }

    return (studentClasses[String(currentUser.id)] || []).map(id => Number(id));
  }, [currentUser, studentClasses]);

  const visibleClasses = useMemo(() => {
    if (currentUser?.role === 'siswa') {
      return classes.filter(cls => joinedClassIds.includes(cls.id));
    }

    if (currentUser?.role === 'guru') {
      return classes.filter(cls => cls.guruId === currentUser.id);
    }

    return classes;
  }, [classes, currentUser, joinedClassIds]);

  const studentCounts = useMemo(() => {
    return classes.reduce((acc, cls) => {
      acc[cls.id] = Object.values(studentClasses).filter(classIds =>
        classIds.map(id => Number(id)).includes(cls.id)
      ).length;
      return acc;
    }, {});
  }, [classes, studentClasses]);

  const mapels = useMemo(
    () =>
      visibleClasses.map((cls, index) => {
        const theme = classThemes[index % classThemes.length];
        return {
          id: String(cls.id),
          classId: cls.id,
          name: cls.name,
          icon: theme.icon,
          teacher: cls.guruName || 'Belum ditentukan',
          teacherId: cls.guruId || null,
          color: theme.color,
          description: cls.description || 'Belum ada deskripsi kelas',
          studentCount: studentCounts[cls.id] || 0
        };
      }),
    [studentCounts, visibleClasses]
  );

  const joinableClasses = useMemo(() => {
    if (currentUser?.role !== 'siswa') {
      return [];
    }

    return classes.filter(cls => !joinedClassIds.includes(cls.id));
  }, [classes, currentUser, joinedClassIds]);

  const currentClassId = useMemo(() => {
    const id = Number(activeMapel);
    return isNaN(id) ? null : id;
  }, [activeMapel]);
  const currentClass = classes.find(cls => cls.id === currentClassId) || null;
  const currentPosts = classPosts[currentClassId] || [];
  const currentMessages = classMessages[currentClassId] || [];
  const currentSchedule = Array.isArray(classSchedules[currentClassId])
    ? classSchedules[currentClassId]
    : (classSchedules[currentClassId] ? [classSchedules[currentClassId]] : []);
  const currentMeet = classMeets[currentClassId] || null;
  const currentAiMessages = aiChats[currentClassId] || [];
  const currentSubmissions = classSubmissions[currentClassId] || {};
  const currentCalendarEvents = useMemo(() => {
    let allEvents = [];

    // 1. Personal Notes (Always show for the logged-in user)
    const personalNotes = personalCalendarNotes[currentUser?.id] || [];
    personalNotes.forEach(note => {
      allEvents.push({ ...note, isPersonal: true });
    });

    // 2. Class Events and Schedules
    if (currentUser?.role === 'siswa') {
      // For students, show events from ALL joined classes
      joinedClassIds.forEach(classId => {
        const events = calendarEvents[classId] || [];
        allEvents = [...allEvents, ...events];

        const schedule = Array.isArray(classSchedules[classId])
          ? classSchedules[classId][0]
          : classSchedules[classId];

        if (schedule && schedule.date) {
          const cls = classes.find(c => c.id === classId);
          allEvents.push({
            id: `schedule-${classId}`,
            date: schedule.date,
            title: schedule.title || `Jadwal ${cls?.name || 'Kelas'}`,
            detail: `${schedule.startTime || schedule.time} - ${schedule.endTime || ''} WIB\n${schedule.location || ''}\n${schedule.note || ''}`,
            type: 'schedule',
            createdBy: 'System'
          });
        }
      });
    } else {
      // For teachers/admins
      if (currentClassId) {
        // Active class view
        const events = calendarEvents[currentClassId] || [];
        allEvents = [...allEvents, ...events];

        const scheduleData = classSchedules[currentClassId];
        const schedule = Array.isArray(scheduleData) ? scheduleData[0] : scheduleData;

        if (schedule && schedule.date) {
          allEvents.push({
            id: `schedule-${currentClassId}`,
            date: schedule.date,
            title: schedule.title || `Jadwal ${currentClass?.name || 'Kelas'}`,
            detail: `${schedule.startTime || schedule.time} - ${schedule.endTime || ''} WIB\n${schedule.location || ''}\n${schedule.note || ''}`,
            type: 'schedule',
            createdBy: 'System'
          });
        }
      } else {
        // Global view (Home page) — show events from ALL classes managed by the teacher
        const managedClasses = classes.filter(c => c.guruId === currentUser?.id);
        managedClasses.forEach(cls => {
          const events = calendarEvents[cls.id] || [];
          allEvents = [...allEvents, ...events];

          const scheduleData = classSchedules[cls.id];
          const schedule = Array.isArray(scheduleData) ? scheduleData[0] : scheduleData;
          if (schedule && schedule.date) {
            allEvents.push({
              id: `schedule-${cls.id}`,
              date: schedule.date,
              title: schedule.title || `Jadwal ${cls.name}`,
              detail: `${schedule.startTime || schedule.time} - ${schedule.endTime || ''} WIB\n${schedule.location || ''}\n${schedule.note || ''}`,
              type: 'schedule',
              createdBy: 'System'
            });
          }
        });
      }
    }

    return allEvents;
  }, [calendarEvents, personalCalendarNotes, currentUser, classSchedules, currentClassId, currentClass, joinedClassIds, classes]);

  const currentStudents = useMemo(() => {
    if (!currentClassId) {
      return [];
    }

    return users.filter(user => {
      if (user.role !== 'siswa') {
        return false;
      }

      return (studentClasses[String(user.id)] || []).map(id => Number(id)).includes(currentClassId);
    });
  }, [currentClassId, studentClasses, users]);

  const upcomingTasks = useMemo(() => {
    const sourceClasses = visibleClasses.length > 0 ? visibleClasses : classes;

    return sourceClasses
      .flatMap(cls =>
        (classPosts[cls.id] || [])
          .filter(post => {
            if (post.type !== 'assignment') return false;
            // Filter out completed tasks for students
            if (currentUser?.role === 'siswa') {
              const submission = classSubmissions[cls.id]?.[post.id]?.[currentUser.id];
              if (submission && (submission.status === 'submitted' || submission.status === 'completed')) {
                return false;
              }
            }
            return true; // Keep all tasks including overdue ones
          })
          .map(post => {
            const dueDate = post.dueDate || 'Belum diatur';
            const dueDateTime = parseDate(dueDate);
            const now = new Date();
            const isOverdue = !isNaN(dueDateTime.getTime()) && dueDateTime < now;

            return {
              id: post.id,
              title: post.title,
              description: post.content || 'Tidak ada deskripsi',
              dueDate: formatDeadlineDate(dueDate),
              className: cls.name,
              classId: cls.id,
              isOverdue: isOverdue
            };
          })
      )
      .sort((a, b) => {
        const dateA = parseDate(a.dueDate);
        const dateB = parseDate(b.dueDate);
        if (isNaN(dateA.getTime())) return 1;
        if (isNaN(dateB.getTime())) return -1;
        return dateA - dateB;
      });
  }, [classPosts, classes, visibleClasses, classSubmissions, currentUser, joinedClassIds]);

  const latestNotification = useMemo(() => {
    // Round to nearest 30 seconds to stabilize memo and prevent flickering during re-renders
    const now = Math.floor(Date.now() / 30000) * 30000;
    const oneDay = 24 * 60 * 60 * 1000;

    // Get all posts across all joined classes for global notification
    const allPosts = [];
    classes.forEach(cls => {
      if (joinedClassIds.includes(cls.id) || currentUser?.role === 'guru') {
        const posts = classPosts[cls.id] || [];
        posts.forEach(p => {
          // Guru doesn't need notifications for their own posts
          if (currentUser?.role === 'guru' && p.authorId === currentUser.id) return;
          allPosts.push({ ...p, className: cls.name, classId: cls.id });
        });
      }
    });
    const globalLatest = allPosts.sort((a, b) => b.id - a.id)[0] || null;

    // Priority 0: Manual Announcements (Real-time Schedules/Meets) - Now for all roles for consistency
    if (localAnnouncements.length > 0) {
      const latest = localAnnouncements[0];
      if (now - (latest.timestamp || 0) < oneDay) {
        return {
          title: latest.title || (latest.type === 'schedule-alert' ? '📅 Jadwal Baru' : '📢 Pengumuman'),
          body: latest.body || latest.text || 'Ada pembaruan di kelas Anda.',
          action: typeof latest.action === 'object' ? 'Lihat Detail' : (latest.action || 'Buka'),
          actionData: typeof latest.action === 'object' ? latest.action : null,
          classId: latest.classId || latest.targetClassId
        };
      }
    }

    // Priority 1: Live Meet — scan ALL joined/owned classes globally (not just current)
    if (currentUser?.role === 'siswa') {
      // Check every class the student is enrolled in
      for (const cls of classes) {
        if (!joinedClassIds.includes(cls.id)) continue;
        const meet = classMeets[cls.id];
        if (meet?.isLive) {
          return {
            title: '🔴 Video Meet Aktif',
            body: `${cls.name} sedang live bersama ${meet.startedBy}. Segera bergabung!`,
            action: 'Buka Meet',
            classId: cls.id
          };
        }
      }
    } else if (currentUser?.role === 'guru') {
      // Guru: only show if there's an active meet in their own class
      // (informational only, no alert — they started it)
      for (const cls of classes) {
        if (cls.guruId !== currentUser.id) continue;
        const meet = classMeets[cls.id];
        if (meet?.isLive) {
          return {
            title: '📡 Meet Sedang Berlangsung',
            body: `${cls.name} sedang live. Kamu yang memulai sesi ini.`,
            action: 'Buka Meet',
            classId: cls.id
          };
        }
      }
    }

    // Priority 2: New Posts (Any Class) - Only if less than 24 hours old
    if (globalLatest && (now - globalLatest.id) < oneDay) {
      return {
        title: globalLatest.type === 'assignment' ? 'Tugas Baru' : 'Pengumuman Baru',
        body: `${globalLatest.authorName} mengirim "${globalLatest.title}" di ${globalLatest.className}.`,
        action: globalLatest.type === 'assignment' ? 'Lihat Tugas' : 'Lihat Kelas',
        classId: globalLatest.classId
      };
    }

    // Priority 3: AI Alerts
    if (aiAlerts.length > 0) {
      const latest = aiAlerts[0];
      return {
        title: latest.title || 'Wibsqi AI Assistant',
        body: latest.text || latest.body || 'Pesan baru dari AI.',
        action: typeof latest.action === 'object' ? 'Lihat Detail' : (latest.action || 'Lihat AI'),
        actionData: typeof latest.action === 'object' ? latest.action : null,
        classId: latest.classId || (typeof latest.action === 'object' ? latest.action.classId : null),
        isAi: latest.isAi !== false
      };
    }

    // Priority 4: Oldest "Latest" Post as fallback
    if (globalLatest) {
      return {
        title: globalLatest.type === 'assignment' ? 'Tugas Terakhir' : 'Pengumuman Terakhir',
        body: `${globalLatest.authorName} mengirim "${globalLatest.title}" di ${globalLatest.className}.`,
        action: globalLatest.type === 'assignment' ? 'Lihat Tugas' : 'Lihat Kelas',
        classId: globalLatest.classId
      };
    }

    return {
      title: 'AI Assistant',
      body: 'Pilih kelas untuk melihat tugas, chat, jadwal, dan bantuan AI yang terhubung.',
      action: 'Buka Kelas'
    };
  }, [aiAlerts, currentClass, currentClassId, currentMeet, classMeets, joinedClassIds, classes, classPosts, currentUser, localAnnouncements]);

  // Proactive AI Engine
  useEffect(() => {
    if (!currentUser) return;

    const checkAlerts = () => {
      const alerts = [];
      const now = new Date();
      const nowMs = now.getTime();

      if (currentUser.role === 'guru') {
        // Teacher Logic: Submissions and Deadlines
        classes.forEach(cls => {
          if (cls.guruId !== currentUser.id) return;

          // 1. Check Submissions (new within last 2 hours)
          const subs = classSubmissions[cls.id] || {};
          Object.entries(subs).forEach(([taskId, studentSubs]) => {
            const task = (classPosts[cls.id] || []).find(p => p.id === Number(taskId));
            Object.entries(studentSubs).forEach(([studentId, sub]) => {
              const subTime = parseDate(sub.submittedAt).getTime();
              const ageHours = (nowMs - subTime) / (1000 * 60 * 60);

              if (sub.submittedAt && ageHours > 0 && ageHours < 2) {
                alerts.push({
                  id: `guru-sub-${cls.id}-${taskId}-${studentId}`,
                  type: 'submission',
                  text: `Siswa baru saja mengumpulkan tugas "${task?.title || 'Tugas'}" di kelas ${cls.name}.`,
                  action: { type: 'redirect', classId: cls.id, channel: 'classroom' },
                  timestamp: subTime
                });
              }
            });
          });

          // 2. Deadline Near or Passed
          const posts = classPosts[cls.id] || [];
          posts.forEach(post => {
            if (post.type === 'assignment' && post.dueDate) {
              const due = parseDate(post.dueDate);
              const diffHours = (due - now) / (1000 * 60 * 60);

              if (diffHours < 24 && diffHours > -2) { // Within 24h before or 2h after
                alerts.push({
                  id: `guru-deadline-${post.id}`,
                  type: 'deadline-alert',
                  text: diffHours > 0
                    ? `Deadline tugas "${post.title}" di kelas ${cls.name} sisa ${Math.ceil(diffHours)} jam lagi!`
                    : `Deadline tugas "${post.title}" di kelas ${cls.name} baru saja berakhir.`,
                  action: { type: 'redirect', classId: cls.id, channel: 'classroom' },
                  timestamp: nowMs
                });
              }
            }
          });

          // 3. Scheduled Meetings from scheduledMeets state (Teacher) - notify 15 mins before
          const clsMeets = scheduledMeets[cls.id] || [];
          clsMeets.forEach(meet => {
            // Parse meeting date and time to get exact timestamp
            let meetDateTime = new Date(meet.date);
            if (meet.time) {
              const [hours, minutes] = meet.time.split(':');
              meetDateTime.setHours(parseInt(hours) || 0, parseInt(minutes) || 0, 0, 0);
            }
            const diffMinutes = (meetDateTime - now) / (1000 * 60);

            // Only notify if meeting is within 15 minutes before start time
            if (diffMinutes > 0 && diffMinutes <= 15) {
              alerts.push({
                id: `meet-guru-${meet.id}`,
                type: 'meeting-alert',
                text: `📅 Meeting dimulai dalam ${Math.ceil(diffMinutes)} menit: "${meet.title}" di kelas ${cls.name}. Link: ${meet.link}`,
                action: { type: 'redirect', classId: cls.id, channel: 'meet' },
                timestamp: nowMs
              });
            }
          });
        });
      } else {
        // Student Logic: Upcoming Deadlines and New Posts
        visibleClasses.forEach(cls => {
          // 1. Upcoming Deadline (if not submitted)
          const posts = classPosts[cls.id] || [];
          posts.forEach(post => {
            if (post.type === 'assignment' && post.dueDate) {
              const due = parseDate(post.dueDate);
              const diffHours = (due - now) / (1000 * 60 * 60);
              const isSubmitted = !!(classSubmissions[cls.id]?.[post.id]?.[currentUser.id]);

              if (diffHours > 0 && diffHours < 48 && !isSubmitted) {
                const deadlineLabel = formatDeadlineDate(post.dueDate);
                alerts.push({
                  id: `task-${post.id}`,
                  type: 'reminder',
                  text: `Ingat, tugas "${post.title}" di kelas ${cls.name} dikumpulkan ${deadlineLabel}! (Deadline: ${post.dueDate})`,
                  action: { type: 'redirect', classId: cls.id, channel: 'classroom' },
                  timestamp: nowMs
                });
              }
            }
          });

          // 2. New Posts (within 2 hours)
          posts.forEach(post => {
            const postTime = typeof post.id === 'number' ? post.id : parseDate(post.createdAt).getTime();
            const ageHours = (nowMs - postTime) / (1000 * 60 * 60);
            if (!isNaN(ageHours) && ageHours > 0 && ageHours < 2) {
              const deadlineText = post.dueDate ? ` (Deadline: ${post.dueDate})` : '';
              alerts.push({
                id: `post-${post.id}`,
                type: 'new-post',
                text: `Halo! Ada ${post.type === 'assignment' ? 'tugas' : 'pengumuman'} baru: "${post.title}" di ${cls.name}${deadlineText}. Klik untuk lihat!`,
                action: { type: 'redirect', classId: cls.id, channel: 'classroom' },
                timestamp: postTime
              });
            }
          });

          // 3. Scheduled Meetings from scheduledMeets state (Student) - notify 15 mins before
          const clsMeets = scheduledMeets[cls.id] || [];
          clsMeets.forEach(meet => {
            // Parse meeting date and time to get exact timestamp
            let meetDateTime = new Date(meet.date);
            if (meet.time) {
              const [hours, minutes] = meet.time.split(':');
              meetDateTime.setHours(parseInt(hours) || 0, parseInt(minutes) || 0, 0, 0);
            }
            const diffMinutes = (meetDateTime - now) / (1000 * 60);

            // Only notify if meeting is within 15 minutes before start time
            if (diffMinutes > 0 && diffMinutes <= 15) {
              alerts.push({
                id: `meet-student-${meet.id}`,
                type: 'meeting-alert',
                text: `📅 Meeting dimulai dalam ${Math.ceil(diffMinutes)} menit: "${meet.title}" di kelas ${cls.name}. Link: ${meet.link}`,
                action: { type: 'redirect', classId: cls.id, channel: 'meet' },
                timestamp: nowMs
              });
            }
          });
        });
      }

      // Filter out dismissed alerts
      const filteredAlerts = alerts.filter(a => !dismissedAlertIds.includes(a.id));

      // Merge: preserve persistent alerts (set by the monitor or schedule functions)
      // so they aren't wiped every 10 seconds by this proactive engine cycle.
      // Preserved ID prefixes:
      //   'instant-meet-live-{classId}'   → ongoing live meet
      //   'instant-meet-ended-{classId}'  → meet just ended
      //   'scheduled-meet-{meetId}'       → newly scheduled meet notification
      //   'canceled-meet-{meetId}'        → canceled meet notification
      //   'schedule-added-'               → newly added schedule
      //   'schedule-deleted-'             → deleted schedule
      //   'schedule-updated-'             → updated schedule
      setAiAlerts(prev => {
        const persistentAlerts = prev.filter(a =>
          (
            a.id?.startsWith('instant-meet-live-') ||
            a.id?.startsWith('instant-meet-ended-') ||
            a.id?.startsWith('scheduled-meet-') ||
            a.id?.startsWith('canceled-meet-') ||
            a.id?.startsWith('schedule-added-') ||
            a.id?.startsWith('schedule-deleted-') ||
            a.id?.startsWith('schedule-updated-')
          ) &&
          !dismissedAlertIds.includes(a.id)
        );
        // Persistent alerts go first (highest priority); add proactive ones that aren't duplicates
        const persistentIds = new Set(persistentAlerts.map(a => a.id));
        const merged = [...persistentAlerts, ...filteredAlerts.filter(a => !persistentIds.has(a.id))];
        return merged;
      });
    };

    checkAlerts(); // Run immediately
    const interval = setInterval(checkAlerts, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [classes, classPosts, classSchedules, classSubmissions, calendarEvents, scheduledMeets, currentUser, visibleClasses, dismissedAlertIds, joinedClassIds]);

  // Active polling: sync classMeets + meet announcements from localStorage every 3 seconds.
  // Needed because the 'storage' event does NOT fire in the same tab that wrote the data.
  useEffect(() => {
    if (!currentUser) return;

    const pollMeets = () => {
      try {
        // 1. Sync classMeets (for live/ended detection)
        const raw = localStorage.getItem('wibsqi_class_meets');
        if (raw) {
          const latestMeets = JSON.parse(raw);
          setClassMeets(prev => {
            const prevStr = JSON.stringify(prev);
            const nextStr = JSON.stringify(latestMeets);
            return prevStr === nextStr ? prev : latestMeets;
          });
        }

        // 2. For students: poll meet announcements written by the teacher
        if (currentUser.role === 'siswa') {
          const annRaw = localStorage.getItem('wibsqi_meet_announcements');
          if (annRaw) {
            const announcements = JSON.parse(annRaw);
            // Only show announcements for classes the student is enrolled in
            const relevant = announcements.filter(a =>
              (a.targetClassId === 'global' || joinedClassIds.includes(Number(a.targetClassId))) &&
              !dismissedAlertIds.includes(a.id)
            );
            if (relevant.length > 0) {
              setAiAlerts(prev => {
                const existingIds = new Set(prev.map(a => a.id));
                const newOnes = relevant.filter(a => !existingIds.has(a.id));
                return newOnes.length === 0 ? prev : [...newOnes, ...prev];
              });
            }
          }
        }
      } catch (e) {
        // Silently ignore parse errors
      }
    };

    pollMeets(); // Run immediately on mount / user change
    const pollInterval = setInterval(pollMeets, 3000);
    return () => clearInterval(pollInterval);
  }, [currentUser, joinedClassIds, dismissedAlertIds]);

  // Monitor instant meeting live status changes across ALL enrolled classes
  // and send real-time notifications to students globally
  useEffect(() => {
    if (!currentUser) return;

    // Determine which classes to monitor
    const classesToWatch = currentUser.role === 'siswa'
      ? classes.filter(cls => joinedClassIds.includes(cls.id))
      : []; // Guru doesn't need live-meet alerts

    classesToWatch.forEach(cls => {
      const lastStatus = instantMeetLiveStateRef.current[cls.id];
      const isCurrentlyLive = classMeets[cls.id]?.isLive || false;

      // INIT: first time seeing this class — record status, don't alert
      if (typeof lastStatus === 'undefined') {
        instantMeetLiveStateRef.current[cls.id] = isCurrentlyLive;
        return;
      }

      // Detect: NOT live → LIVE (meeting just started)
      if (!lastStatus && isCurrentlyLive) {
        const meet = classMeets[cls.id];
        const alertId = `instant-meet-live-${cls.id}`;
        setAiAlerts(prev => [
          {
            id: alertId,
            type: 'meeting-alert',
            text: `🔴 LIVE! ${cls.name} sedang live bersama ${meet?.startedBy || 'guru'}. Segera bergabung!`,
            action: { type: 'redirect', classId: cls.id, channel: 'meet' },
            timestamp: Date.now()
          },
          ...prev.filter(a => a.id !== alertId)
        ]);
      }

      // Detect: LIVE → NOT live (meeting ended)
      if (lastStatus && !isCurrentlyLive) {
        const alertId = `instant-meet-ended-${cls.id}`;
        // Remove the "LIVE" alert and add "ended" alert
        setAiAlerts(prev => [
          {
            id: alertId,
            type: 'meeting-alert',
            text: `⏹️ Meeting ${cls.name} telah diakhiri. Terima kasih telah hadir!`,
            action: { type: 'redirect', classId: cls.id, channel: 'classroom' },
            timestamp: Date.now()
          },
          ...prev.filter(a => a.id !== alertId && a.id !== `instant-meet-live-${cls.id}`)
        ]);
      }

      // Update ref
      instantMeetLiveStateRef.current[cls.id] = isCurrentlyLive;
    });
  }, [classMeets, classes, joinedClassIds, currentUser]);


  useEffect(() => {
    if (activeMapel !== 'home' && !mapels.some(mapel => mapel.id === activeMapel)) {
      setActiveMapel('home');
    }
  }, [activeMapel, mapels]);

  const selectClassroomHome = () => {
    setHomeView('classes');
    setActiveMapel('home');
  };

  const selectUpcomingTasksHome = () => {
    setHomeView('tasks');
    setActiveMapel('home');
  };

  const selectScheduleHome = () => {
    setHomeView('schedule');
    setActiveMapel('home');
  };

  const addClass = (classData) => {
    const newClass = {
      id: Date.now(),
      name: classData.name.trim(),
      description: classData.description?.trim() || '',
      guruId: classData.guruId ? parseInt(classData.guruId, 10) : null,
      guruName: classData.guruName || 'Belum ditentukan'
    };

    setClasses(prev => [...prev, newClass]);
    setClassPosts(prev => ensureClassBucket(prev, newClass.id, []));
    setClassMessages(prev => ensureClassBucket(prev, newClass.id, []));
    setClassSchedules(prev => ensureClassBucket(prev, newClass.id, {
      day: 'Belum diatur',
      time: 'Belum diatur',
      location: 'Belum diatur',
      note: 'Guru belum menambahkan jadwal.'
    }));
    setClassMeets(prev => ensureClassBucket(prev, newClass.id, {
      isLive: false,
      startedBy: '',
      startedAt: '',
      link: '',
      note: 'Belum ada video meet aktif.'
    }));
    setAiChats(prev => ensureClassBucket(prev, newClass.id, [
      {
        id: Date.now() + 1,
        sender: 'ai',
        text: `Kelas ${newClass.name} sudah aktif. Saya siap membantu guru dan siswa di kelas ini.`,
        createdAt: makeTimestamp()
      }
    ]));
    setCalendarEvents(prev => ensureClassBucket(prev, newClass.id, []));
    setActiveMapel(String(newClass.id));
    setActiveChannel('classroom');

    return { success: true, classItem: newClass };
  };

  const joinClass = (classId) => {
    if (currentUser?.role !== 'siswa') {
      return { success: false, message: 'Hanya siswa yang dapat join kelas' };
    }

    const normalizedClassId = Number(classId);
    const targetClass = classes.find(cls => cls.id === normalizedClassId);

    if (!targetClass) {
      return { success: false, message: 'Kelas tidak ditemukan' };
    }

    const studentKey = String(currentUser.id);
    const enrolledClasses = (studentClasses[studentKey] || []).map(id => Number(id));

    if (enrolledClasses.includes(normalizedClassId)) {
      return { success: false, message: 'Kamu sudah tergabung di kelas ini' };
    }

    setStudentClasses(prev => ({
      ...prev,
      [studentKey]: [...(prev[studentKey] || []), normalizedClassId]
    }));
    setActiveMapel(String(normalizedClassId));
    setActiveChannel('classroom');

    return { success: true, classItem: targetClass };
  };

  const addClassPost = async ({ title, content, type, dueDate, media = [] }) => {
    if (!currentClassId || !currentUser) {
      return { success: false, message: 'Pilih kelas terlebih dahulu' };
    }

    if (currentUser.role === 'siswa') {
      return { success: false, message: 'Siswa tidak dapat membuat postingan kelas' };
    }

    try {
      // Accept links and files; links have url, files have content base64
      const processedMedia = media.filter(item => {
        if (!item.name) {
          console.warn('Invalid media item:', item);
          return false;
        }
        if (item.type === 'link') {
          if (!item.url) {
            console.warn('Link missing url:', item.name);
            return false;
          }
          return true;
        }
        if (!item.content || !item.content.startsWith('data:')) {
          console.warn('File missing valid base64 content:', item.name);
          return false;
        }
        return true;
      });

      const newPost = {
        id: Date.now(),
        type,
        title: title.trim(),
        content: content.trim(),
        authorId: currentUser.id,
        authorName: currentUser.name,
        createdAt: makeTimestamp(),
        media: processedMedia,
        ...(type === 'assignment' && dueDate ? { dueDate } : {})
      };

      setClassPosts(prev => ({
        ...prev,
        [currentClassId]: [newPost, ...(prev[currentClassId] || [])]
      }));

      return { success: true, post: newPost };
    } catch (error) {
      console.error('addClassPost error:', error);
      return { success: false, message: 'Gagal membuat postingan' };
    }
  };

  const deleteClassPost = async (classId, postId) => {
    try {
      const normalizedClassId = Number(classId);
      setClassPosts(prev => {
        const currentPosts = prev[normalizedClassId] || [];
        return {
          ...prev,
          [normalizedClassId]: currentPosts.filter(p => p.id !== postId)
        };
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting post:', error);
      return { success: false, message: 'Gagal menghapus post' };
    }
  };

  const sendClassMessage = (message, replyToId = null) => {
    if (!currentClassId || !currentUser || !message.trim()) {
      return { success: false, message: 'Pesan tidak boleh kosong' };
    }

    const newMessage = {
      id: Date.now(),
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      message: message.trim(),
      replyToId,
      createdAt: makeTimestamp()
    };

    setClassMessages(prev => ({
      ...prev,
      [currentClassId]: [...(prev[currentClassId] || []), newMessage]
    }));

    return { success: true, chat: newMessage };
  };

  const editClassMessage = (classId, messageId, newText) => {
    if (!classId || !newText.trim()) return { success: false };
    setClassMessages(prev => {
      const messages = prev[classId] || [];
      return {
        ...prev,
        [classId]: messages.map(m => m.id === messageId ? { ...m, message: newText.trim(), isEdited: true, editedAt: makeTimestamp() } : m)
      };
    });
    return { success: true };
  };

  const deleteClassMessage = (classId, messageId) => {
    if (!classId) return { success: false };
    setClassMessages(prev => {
      const messages = prev[classId] || [];
      return {
        ...prev,
        [classId]: messages.filter(m => m.id !== messageId)
      };
    });
    return { success: true };
  };

  const updateClassSchedule = ({ classId, day, time, location, note, date, startTime, endTime, title }) => {
    let targetClassId = classId || (currentClassId === null ? 'global' : currentClassId);

    if (!targetClassId || !currentUser || (isNaN(Number(targetClassId)) && targetClassId !== 'global')) {
      return { success: false, message: 'Pilih kelas terlebih dahulu atau simpan sebagai jadwal global' };
    }

    if (currentUser.role === 'siswa') {
      return { success: false, message: 'Siswa tidak dapat mengubah jadwal' };
    }

    // Generate unique ID for new schedule
    const scheduleId = `schedule-${targetClassId}-${Date.now()}`;
    const targetClass = classes.find(c => c.id === Number(targetClassId));

    // Create new schedule object
    const newSchedule = {
      id: scheduleId,
      // Primary format fields (day-based)
      day: day?.trim() || 'Belum diatur',
      startTime: startTime || '',
      endTime: endTime || '',
      title: title?.trim() || `Jadwal ${targetClass?.name || 'Kelas'}`,
      // Legacy format fields (for backward compatibility)
      date: date || '',
      time: time?.trim() || (startTime && endTime ? `${startTime} - ${endTime} WIB` : 'Belum diatur'),
      location: location?.trim() || 'Belum diatur',
      note: note?.trim() || 'Belum ada catatan tambahan.',
      createdAt: new Date().toISOString()
    };

    setClassSchedules(prev => {
      const currentSchedules = Array.isArray(prev[targetClassId]) ? prev[targetClassId] : [];
      // Handle backward compatibility - convert single schedule to array if needed
      if (currentSchedules.length === 0 && prev[targetClassId] && typeof prev[targetClassId] === 'object') {
        // Convert old single schedule to array format
        const oldSchedule = prev[targetClassId];
        if (oldSchedule.day || oldSchedule.date) {
          currentSchedules.push({
            id: `schedule-${targetClassId}-legacy`,
            ...oldSchedule,
            createdAt: oldSchedule.createdAt || new Date().toISOString()
          });
        }
      }

      return {
        ...prev,
        [targetClassId]: [...currentSchedules, newSchedule]
      };
    });

    const scheduleAlertId = `schedule-added-${scheduleId}`;
    publishScheduleAnnouncement({
      id: scheduleAlertId,
      text: `✅ Jadwal "${newSchedule.title}" untuk ${targetClass?.name || 'kelas'} baru saja ditambahkan${newSchedule.day ? ` pada ${newSchedule.day}` : ''}${newSchedule.startTime ? ` pukul ${newSchedule.startTime}` : ''}.`,
      action: 'Lihat Jadwal',
      targetClassId: targetClassId
    });

    return { success: true, schedule: newSchedule };
  };

  const publishScheduleAnnouncement = ({ id, text, action = 'Lihat Jadwal', targetClassId }) => {
    const announcement = {
      id,
      type: 'schedule-alert',
      title: '📅 Jadwal',
      body: text,
      action,
      targetClassId,
      classId: targetClassId,
      timestamp: Date.now()
    };

    const existing = Array.isArray(localAnnouncements) ? localAnnouncements : [];
    const updatedAnnouncements = [announcement, ...existing.filter(a => a.id !== id)].slice(0, 50);
    setLocalAnnouncements(updatedAnnouncements);

    try {
      localStorage.setItem('wibsqi_meet_announcements', JSON.stringify(updatedAnnouncements));
    } catch (e) {
      console.warn('Failed to write schedule announcement to localStorage:', e);
    }
  };

  // Improved function to delete specific schedule (searches across all class buckets)
  const deleteClassSchedule = (scheduleId) => {
    if (!currentUser) return { success: false, message: 'Harus login' };
    if (currentUser.role === 'siswa') return { success: false, message: 'Siswa tidak dapat menghapus jadwal' };

    let deletedSchedule = null;
    let found = false;
    setClassSchedules(prev => {
      const newSchedules = { ...prev };

      Object.keys(newSchedules).forEach(cId => {
        if (Array.isArray(newSchedules[cId])) {
          const remaining = [];
          newSchedules[cId].forEach(s => {
            if (s.id === scheduleId) {
              deletedSchedule = { ...s, cId };
            } else {
              remaining.push(s);
            }
          });
          if (remaining.length < (prev[cId] || []).length) found = true;
          newSchedules[cId] = remaining;
        }
      });

      return newSchedules;
    });

    if (deletedSchedule) {
      publishScheduleAnnouncement({
        id: `schedule-deleted-${scheduleId}`,
        text: `❌ Jadwal "${deletedSchedule.title}" baru saja dihapus.`,
        action: 'Lihat Jadwal',
        targetClassId: deletedSchedule.cId
      });
    }

    return { success: true };
  };

  // Improved function to edit specific schedule (searches across all class buckets)
  const editClassSchedule = (scheduleId, { day, time, location, note, date, startTime, endTime, title }) => {
    if (!currentUser) return { success: false, message: 'Harus login' };
    if (currentUser.role === 'siswa') return { success: false, message: 'Siswa tidak dapat mengubah jadwal' };

    let updatedSchedule = null;
    setClassSchedules(prev => {
      const newSchedules = { ...prev };
      let found = false;

      Object.keys(newSchedules).forEach(cId => {
        if (Array.isArray(newSchedules[cId])) {
          const idx = newSchedules[cId].findIndex(s => s.id === scheduleId);
          if (idx !== -1) {
            newSchedules[cId][idx] = {
              ...newSchedules[cId][idx],
              day: day?.trim() || newSchedules[cId][idx].day,
              startTime: startTime || newSchedules[cId][idx].startTime,
              endTime: endTime || newSchedules[cId][idx].endTime,
              location: location?.trim() || newSchedules[cId][idx].location,
              note: note?.trim() || newSchedules[cId][idx].note,
              date: date || newSchedules[cId][idx].date,
              title: title?.trim() || newSchedules[cId][idx].title,
              time: time?.trim() || (startTime && endTime ? `${startTime} - ${endTime} WIB` : newSchedules[cId][idx].time),
              updatedAt: new Date().toISOString()
            };
            updatedSchedule = { ...newSchedules[cId][idx], cId };
            found = true;
          }
        }
      });

      return newSchedules;
    });

    if (updatedSchedule) {
      publishScheduleAnnouncement({
        id: `schedule-updated-${scheduleId}`,
        text: `✅ Jadwal "${updatedSchedule.title}" untuk ${classes.find(c => c.id === Number(updatedSchedule.cId))?.name || 'kelas'} baru saja diperbarui${updatedSchedule.day ? ` pada ${updatedSchedule.day}` : ''}${updatedSchedule.startTime ? ` pukul ${updatedSchedule.startTime}` : ''}.`,
        action: 'Lihat Jadwal',
        targetClassId: updatedSchedule.cId
      });
    }

    return { success: true };
  };

  const toggleClassMeet = (meetLink = '') => {
    if (!currentClassId || !currentUser) {
      return { success: false, message: 'Pilih kelas terlebih dahulu' };
    }

    if (currentUser.role === 'siswa') {
      return { success: false, message: 'Hanya guru yang dapat memulai meet' };
    }

    let updatedMeet = null;
    setClassMeets(prev => {
      const current = prev[currentClassId] || {
        isLive: false,
        startedBy: '',
        startedAt: '',
        link: '',
        note: 'Belum ada video meet aktif.'
      };

      updatedMeet = current.isLive
        ? { isLive: false, startedBy: '', startedAt: '', link: '', note: 'Sesi meet sudah diakhiri guru.' }
        : {
          isLive: true,
          startedBy: currentUser.name,
          startedAt: makeTimestamp(),
          link: meetLink || current.link || '',
          note: meetLink ? 'Guru sedang membuka sesi diskusi langsung.' : 'Guru sedang membuka sesi diskusi langsung.'
        };

      return {
        ...prev,
        [currentClassId]: updatedMeet
      };
    });

    return { success: true, meet: updatedMeet };
  };

  const sendAiMessage = async (message, replyToId = null) => {
    if (!currentUser || !message.trim()) {
      return { success: false, message: 'Pertanyaan AI tidak boleh kosong' };
    }

    const normalized = message.trim();
    const previousAiMessages = aiChats[currentClassId] || globalAiChat || [];

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      authorName: currentUser.name,
      text: normalized,
      replyToId,
      createdAt: makeTimestamp()
    };

    // Update both states immediately for UI responsiveness
    setGlobalAiChat(prev => [...prev, userMessage]);
    if (currentClassId) {
      setAiChats(prev => ({
        ...prev,
        [currentClassId]: [...(prev[currentClassId] || []), userMessage]
      }));
    }

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        text: 'Maaf, API Key Gemini belum dikonfigurasi. Silakan tambahkan VITE_GEMINI_API_KEY di file .env terlebih dahulu agar saya bisa menjawab pertanyaan Anda.',
        createdAt: makeTimestamp()
      };
      setAiChats(prev => ({
        ...prev,
        [currentClassId]: [...(prev[currentClassId] || []), errorMessage]
      }));
      return { success: false, chat: errorMessage };
    }

    try {
      const systemContext = generatePrompt({
        question: normalized,
        currentClass,
        currentPosts: classPosts[currentClassId] || [],
        currentSchedule: classSchedules[currentClassId] || null,
        currentMeet: classMeets[currentClassId] || null,
        currentStudents,
        currentMessages: classMessages[currentClassId] || [],
        previousAiMessages,
        currentUser,
        userNotes
      });

      // Prepare chat history for Gemini API
      const contents = [
        { role: 'user', parts: [{ text: systemContext }] },
        { role: 'model', parts: [{ text: 'Baik, saya mengerti konteksnya. Apa yang ingin Anda tanyakan?' }] }
      ];

      // Add recent context (last 4 messages)
      const recentHistory = previousAiMessages.slice(-4).map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));
      contents.push(...recentHistory);

      // Add current question
      contents.push({ role: 'user', parts: [{ text: normalized }] });
      // Daftar model dengan fallback otomatis: jika sebuah model sudah
      // di-retire Google (404), kuota habis (429), atau server overload (503),
      // dicoba model berikutnya secara berurutan.
      // Alias "gemini-flash-latest" selalu menunjuk model Flash stabil terbaru.
      const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];

      let data = null;
      let lastStatus = null;
      for (const model of GEMINI_MODELS) {
        const generationConfig = {
          temperature: 0.7,
          maxOutputTokens: 1024,
        };
        // Nonaktifkan "thinking" di Gemini 2.5 agar kuat token tidak habis
        // untuk proses internal dan jawaban tidak kosong.
        if (model.startsWith('gemini-2.5')) {
          generationConfig.thinkingConfig = { thinkingBudget: 0 };
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({ contents, generationConfig })
        });

        if (response.ok) {
          data = await response.json();
          break;
        }

        lastStatus = response.status;
        const errorBody = await response.text().catch(() => '');
        console.warn(`Gemini model "${model}" gagal (HTTP ${lastStatus}):`, errorBody);

        // 404 = model tidak ditemukan/di-retire, 400 = config tidak didukung,
        // 408/429/500/503 = timeout/kuota/overload → semua dicoba ke model berikutnya.
        // 401/403 = API key salah → langsung berhenti (mencoba model lain tak berguna).
        if (![400, 404, 408, 429, 500, 503].includes(response.status)) break;

        // Jeda singkat sebelum mencoba model berikutnya (kecuali di model terakhir)
        if (model !== GEMINI_MODELS[GEMINI_MODELS.length - 1]) {
          await new Promise(resolve => setTimeout(resolve, 800));
        }
      }

      if (!data) {
        throw new Error(`API Error: ${lastStatus || 'tanpa respons'} (semua model Gemini gagal)`);
      }
      let answerText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Maaf, saya tidak mengerti. Coba tanyakan lagi.';

      // --- AI COMMAND PARSER ---
      // 1. Handle [ADD_CALENDAR|YYYY-MM-DD|Title|Detail]
      const calendarMatch = answerText.match(/\[ADD_CALENDAR\|([^|]+)\|([^|]+)\|([^\]]+)\]/);
      if (calendarMatch) {
        const [, date, title, detail] = calendarMatch;
        addCalendarEvent({ date, title, detail, type: 'task' });
        // Strip marker from text
        answerText = answerText.replace(/\[ADD_CALENDAR\|[^\]]+\]/g, '').trim();
      }

      // 2. Handle [ADD_NOTE|Content]
      const noteMatch = answerText.match(/\[ADD_NOTE\|([^\]]+)\]/);
      if (noteMatch) {
        const [, content] = noteMatch;
        setUserNotes(prev => [...prev, content.trim()]);
        // Strip marker from text
        answerText = answerText.replace(/\[ADD_NOTE\|[^\]]+\]/g, '').trim();
      }

      // 3. Handle [START_MEET|Note]
      const startMeetMatch = answerText.match(/\[START_MEET\|([^\]]+)\]/);
      if (startMeetMatch && currentUser.role === 'guru') {
        const [, note] = startMeetMatch;
        // Teachers should input links manually or we use a placeholder that they can edit
        const meetResult = toggleClassMeet('');

        // Send real-time notification to all students in the class
        if (meetResult.success && meetResult.meet?.isLive) {
          const alertId = `instant-meet-start-${Date.now()}`;
          setAiAlerts(prev => [
            {
              id: alertId,
              type: 'meeting-alert',
              text: `🔴 LIVE! ${currentClass?.name} sedang live bersama ${currentUser.name}. Segera bergabung!`,
              action: { type: 'redirect', classId: currentClassId, channel: 'meet' },
              timestamp: Date.now()
            },
            ...prev.filter(a => a.id !== alertId)
          ]);
        }

        answerText = answerText.replace(/\[START_MEET\|[^\]]+\]/g, '').trim();
      }

      // 4. Handle [SCHEDULE_MEET|Date|Time|Title]
      const scheduleMeetMatch = answerText.match(/\[SCHEDULE_MEET\|([^|]+)\|([^|]+)\|([^\]]+)\]/);
      if (scheduleMeetMatch && currentUser.role === 'guru') {
        const [, date, time, title] = scheduleMeetMatch;
        // Generate a meeting link (temporary - teacher can update it)
        const meetingLink = generateRandomMeetLink();
        // Call addScheduledMeet to create the scheduled meeting AND notification alert
        addScheduledMeet({
          date,
          time,
          link: meetingLink,
          title: title.trim()
        });
        answerText = answerText.replace(/\[SCHEDULE_MEET\|[^\]]+\]/g, '').trim();
      }

      // 5. Handle [ADD_SCHEDULE|Day|Start|End|Title|Location|Note]
      const addScheduleMatch = answerText.match(/\[ADD_SCHEDULE\|([^|]+)\|([^|]+)\|([^|]+)\|([^|]+)(?:\|([^|]*))?(?:\|([^\]]*))?\]/);
      if (addScheduleMatch && currentUser.role === 'guru') {
        const [, day, startTime, endTime, title, location, note] = addScheduleMatch;
        updateClassSchedule({
          classId: currentClassId || 'global',
          day: day.trim(),
          startTime: startTime.trim(),
          endTime: endTime.trim(),
          title: title.trim(),
          location: (location || '').trim(),
          note: (note || '').trim()
        });
        answerText = answerText.replace(/\[ADD_SCHEDULE\|[^\]]+\]/g, '').trim();
      }

      // 6. Handle [END_MEET]
      if (answerText.includes('[END_MEET]') && currentUser.role === 'guru') {
        const meetResult = toggleClassMeet(); // Without arguments, it toggles (ends if live)

        // Send real-time notification to all students that meeting has ended
        if (meetResult.success && !meetResult.meet?.isLive) {
          const alertId = `instant-meet-end-${Date.now()}`;
          setAiAlerts(prev => [
            {
              id: alertId,
              type: 'meeting-alert',
              text: `⏹️ Meeting ${currentClass?.name} telah diakhiri. Terima kasih telah hadir!`,
              action: { type: 'redirect', classId: currentClassId, channel: 'classroom' },
              timestamp: Date.now()
            },
            ...prev.filter(a => a.id !== alertId)
          ]);
        }

        answerText = answerText.replace('[END_MEET]', '').trim();
      }

      const aiMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        text: answerText,
        createdAt: makeTimestamp()
      };

      setGlobalAiChat(prev => [...prev, aiMessage]);
      if (currentClassId) {
        setAiChats(prev => ({
          ...prev,
          [currentClassId]: [...(prev[currentClassId] || []), aiMessage]
        }));
      }
      return { success: true, chat: aiMessage };

    } catch (error) {
      console.error('Gemini API Error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        text: `Maaf, terjadi kesalahan saat menghubungi server AI (${error.message}). Mohon periksa koneksi internet atau konfigurasi API Key Anda.`,
        createdAt: makeTimestamp()
      };

      setGlobalAiChat(prev => [...prev, errorMessage]);
      if (currentClassId) {
        setAiChats(prev => ({
          ...prev,
          [currentClassId]: [...(prev[currentClassId] || []), errorMessage]
        }));
      }
      return { success: false, chat: errorMessage };
    }
  };

  const editAiMessage = (classId, messageId, newText) => {
    if (!newText.trim()) return { success: false };
    const text = newText.trim();
    const editedAt = makeTimestamp();
    if (classId) {
      setAiChats(prev => {
        const messages = prev[classId] || [];
        return {
          ...prev,
          [classId]: messages.map(m => m.id === messageId ? { ...m, text, isEdited: true, editedAt } : m)
        };
      });
    } else {
      setGlobalAiChat(prev => prev.map(m => m.id === messageId ? { ...m, text, isEdited: true, editedAt } : m));
    }
    return { success: true };
  };

  const deleteAiMessage = (classId, messageId) => {
    if (classId) {
      setAiChats(prev => {
        const messages = prev[classId] || [];
        return {
          ...prev,
          [classId]: messages.filter(m => m.id !== messageId)
        };
      });
    } else {
      setGlobalAiChat(prev => prev.filter(m => m.id !== messageId));
    }
    return { success: true };
  };

  const addCalendarEvent = ({ date, title, detail, type = 'note', isPersonal: explicitIsPersonal }) => {
    if (!currentUser) {
      return { success: false, message: 'Harus login terlebih dahulu' };
    }

    if (!date || !title.trim()) {
      return { success: false, message: 'Tanggal dan judul wajib diisi' };
    }

    const isStudent = currentUser.role === 'siswa';

    // Determine if the note should be personal
    // 1. If explicitly requested as personal, it's personal
    // 2. If student, always personal
    // 3. If teacher and no active class, always personal
    const isPersonal = explicitIsPersonal === true || isStudent || !currentClassId;

    if (!isPersonal && !currentClassId) {
      return { success: false, message: 'Pilih kelas terlebih dahulu untuk membuat agenda kelas' };
    }

    const newEvent = {
      id: Date.now(),
      date,
      title: title.trim(),
      detail: detail.trim(),
      type,
      createdBy: currentUser.name
    };

    if (isPersonal) {
      setPersonalCalendarNotes(prev => {
        const userNotes = prev[currentUser.id] || [];
        return {
          ...prev,
          [currentUser.id]: [newEvent, ...userNotes]
        };
      });
    } else {
      setCalendarEvents(prev => ({
        ...prev,
        [currentClassId]: [newEvent, ...(prev[currentClassId] || [])]
      }));
    }

    return { success: true, event: newEvent };
  };

  const addScheduledMeet = ({ date, time, link, note, title }) => {
    if (!currentClassId || !currentUser) {
      return { success: false, message: 'Pilih kelas terlebih dahulu' };
    }
    if (!date || !link.trim()) {
      return { success: false, message: 'Tanggal dan link meeting wajib diisi' };
    }

    const meetId = Date.now();
    const newMeet = {
      id: meetId,
      date,
      time: time || '',
      link: link.trim(),
      note: note?.trim() || '',
      title: title?.trim() || `Meeting ${currentClass?.name || 'Kelas'}`,
      classId: currentClassId,
      className: currentClass?.name || 'Kelas',
      createdBy: currentUser.name,
      createdAt: makeTimestamp()
    };

    // Save to scheduledMeets state
    setScheduledMeets(prev => ({
      ...prev,
      [currentClassId]: [newMeet, ...(prev[currentClassId] || [])]
    }));

    // Also add to calendar for visibility
    addCalendarEvent({
      date,
      title: newMeet.title,
      detail: `Waktu: ${time || 'Belum diatur'} | Link: ${link.trim()} | ${note || ''}`,
      type: 'meet'
    });

    // Write announcement to shared localStorage so students can pick it up via polling.
    // We do NOT call setAiAlerts here because that only affects the teacher's own state.
    const alertId = `scheduled-meet-${meetId}`;
    try {
      const existing = JSON.parse(localStorage.getItem('wibsqi_meet_announcements') || '[]');
      const announcement = {
        id: alertId,
        type: 'meeting-alert',
        text: `\uD83D\uDCC5 Meeting dijadwalkan! "${newMeet.title}" pada ${date}${time ? ' pukul ' + time : ''}. Link: ${link.trim()}`,
        action: { type: 'redirect', classId: currentClassId, channel: 'meet' },
        targetClassId: currentClassId,
        timestamp: Date.now()
      };
      // Prepend and keep only the latest 50 announcements to avoid unbounded growth
      localStorage.setItem(
        'wibsqi_meet_announcements',
        JSON.stringify([announcement, ...existing.filter(a => a.id !== alertId)].slice(0, 50))
      );
    } catch (e) {
      console.warn('Failed to write meet announcement to localStorage:', e);
    }

    return { success: true, meet: newMeet };
  };

  const deleteScheduledMeet = (meetId) => {
    if (!currentClassId || !currentUser) {
      return { success: false, message: 'Pilih kelas terlebih dahulu' };
    }
    if (currentUser.role === 'siswa') {
      return { success: false, message: 'Hanya guru yang dapat menghapus jadwal meet' };
    }

    const meetToDelete = (scheduledMeets[currentClassId] || []).find(m => m.id === meetId);
    const meetTitle = meetToDelete ? meetToDelete.title : 'Meeting';

    setScheduledMeets(prev => ({
      ...prev,
      [currentClassId]: (prev[currentClassId] || []).filter(m => m.id !== meetId)
    }));

    // Also remove the related announcement from localStorage so students don't see a stale notification
    // And append a cancel announcement
    const cancelId = `canceled-meet-${meetId}`;
    try {
      const existing = JSON.parse(localStorage.getItem('wibsqi_meet_announcements') || '[]');
      const newAnnouncements = existing.filter(a => a.id !== `scheduled-meet-${meetId}`);
      const cancelAnnouncement = {
        id: cancelId,
        type: 'meeting-alert',
        text: `❌ Jadwal meeting dibatalkan: "${meetTitle}"`,
        action: { type: 'redirect', classId: currentClassId, channel: 'meet' },
        targetClassId: currentClassId,
        timestamp: Date.now()
      };

      localStorage.setItem(
        'wibsqi_meet_announcements',
        JSON.stringify([cancelAnnouncement, ...newAnnouncements].slice(0, 50))
      );
    } catch (e) { /* ignore */ }
  };

  const deleteCalendarEvent = (eventId, isPersonal = false) => {
    if (!currentUser) return { success: false };

    if (isPersonal) {
      setPersonalCalendarNotes(prev => {
        const userNotes = prev[currentUser.id] || [];
        return {
          ...prev,
          [currentUser.id]: userNotes.filter(note => note.id !== eventId)
        };
      });
    } else {
      if (currentUser.role !== 'guru') return { success: false, message: 'Hanya guru yang bisa menghapus agenda kelas' };
      if (!currentClassId) return { success: false };

      setCalendarEvents(prev => {
        const classEvents = prev[currentClassId] || [];
        return {
          ...prev,
          [currentClassId]: classEvents.filter(event => event.id !== eventId)
        };
      });
    }

    return { success: true };
  };
  const openTaskFromSidebar = (classId) => {
    setActiveMapel(String(classId));
    setActiveChannel('classroom');
  };

  const openNotificationTarget = () => {
    if (latestNotification) {
      // Handle explicit redirect objects first
      if (latestNotification.actionData && latestNotification.actionData.type === 'redirect') {
        const { classId, channel } = latestNotification.actionData;
        if (classId) setActiveMapel(String(classId));
        if (channel) setActiveChannel(channel);
        return;
      }

      if (latestNotification.isAi) {
        openAiChat();
        return;
      }
      if (latestNotification.action === 'Lihat Jadwal' || latestNotification.action === 'Buka Jadwal') {
        setActiveMapel('home');
        setHomeView('schedule');
        return;
      }
      if (latestNotification.classId) {
        setActiveMapel(String(latestNotification.classId));
        setActiveChannel(latestNotification.action === 'Buka Meet' ? 'meet' : 'classroom');
        return;
      }
    }
    setActiveMapel('home');
    setHomeView('classes');
  };

  const openAiChat = () => {
    setIsGlobalAiOpen(prev => !prev);
  };

  const closeAiChat = () => {
    setIsGlobalAiOpen(false);
  };

  const submitAssignment = useCallback(async (classId, taskId, submission) => {
    if (!currentUser || currentUser.role !== 'siswa') {
      return { success: false, message: 'Hanya siswa yang dapat mengumpulkan tugas' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);

      const taskPost = currentPosts.find(p => p.id === normalizedTaskId);
      const dueDateStr = taskPost?.dueDate;

      const processedFiles = (submission.files || []).filter(fileItem => {
        if (!fileItem.name) return false;
        if (fileItem.type === 'link') return !!fileItem.url;
        return fileItem.content && fileItem.content.startsWith('data:');
      });

      const nowStr = makeTimestamp();
      const safeSubmission = {
        ...submission,
        submittedAt: submission.submittedAt || nowStr,
        files: processedFiles,
        status: 'submitted',
        isLate: isSubmissionLate(dueDateStr, submission.submittedAt || nowStr),
        feedback: ''
      };

      setClassSubmissions(prev => {
        const classSubs = prev[normalizedClassId] || {};
        const taskSubs = classSubs[normalizedTaskId] || {};
        return {
          ...prev,
          [normalizedClassId]: {
            ...classSubs,
            [normalizedTaskId]: {
              ...taskSubs,
              [currentUser.id]: safeSubmission
            }
          }
        };
      });

      return { success: true, submission: safeSubmission };
    } catch (error) {
      console.error('submitAssignment error:', error);
      return { success: false, message: 'Gagal menyimpan pengumpulan tugas' };
    }
  }, [currentUser, currentPosts, isSubmissionLate]);

  const getStudentSubmissions = useCallback((classId, taskId, studentId) => {
    const normalizedClassId = Number(classId);
    const normalizedTaskId = Number(taskId);
    const normalizedStudentId = Number(studentId);
    return classSubmissions[normalizedClassId]?.[normalizedTaskId]?.[normalizedStudentId] || null;
  }, [classSubmissions]);

  const getSubmissionStatus = useCallback((classId, taskId, studentId) => {
    const sub = getStudentSubmissions(classId, taskId, studentId);
    return sub?.status || 'none';
  }, [getStudentSubmissions]);

  const editStudentSubmission = async (classId, taskId, submission) => {
    if (!currentUser || currentUser.role !== 'siswa') {
      return { success: false, message: 'Hanya siswa yang dapat mengedit tugasnya' };
    }

    const currentSub = getStudentSubmissions(classId, taskId, currentUser.id);
    if (!currentSub) {
      return { success: false, message: 'Tidak ada pengumpulan tugas untuk diedit' };
    }
    if (currentSub.status === 'completed') {
      return { success: false, message: 'Tugas sudah selesai dan tidak bisa diedit lagi' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);
      const taskPost = currentPosts.find(p => p.id === normalizedTaskId);
      const dueDateStr = taskPost?.dueDate;

      const processedFiles = (submission.files || []).filter(fileItem => {
        if (!fileItem.name) return false;
        if (fileItem.type === 'link') {
          return !!fileItem.url;
        }
        if (!fileItem.content || !fileItem.content.startsWith('data:')) return false;
        return true;
      });

      const updatedSubmission = {
        text: submission.text || '',
        files: processedFiles,
        submittedAt: currentSub.submittedAt, // Keep original submit time for late check
        status: 'submitted',
        isLate: isSubmissionLate(dueDateStr, currentSub.submittedAt),
        feedback: currentSub.feedback || ''
      };

      setClassSubmissions(prev => {
        const classSubs = prev[normalizedClassId] || {};
        const taskSubs = classSubs[normalizedTaskId] || {};
        return {
          ...prev,
          [normalizedClassId]: {
            ...classSubs,
            [normalizedTaskId]: {
              ...taskSubs,
              [currentUser.id]: updatedSubmission
            }
          }
        };
      });

      return { success: true, submission: updatedSubmission };
    } catch (error) {
      console.error('editStudentSubmission error:', error);
      return { success: false, message: 'Gagal menyimpan perubahan' };
    }
  };

  const deleteStudentSubmission = async (classId, taskId) => {
    if (!currentUser || currentUser.role !== 'siswa') {
      return { success: false, message: 'Hanya siswa yang dapat menghapus tugasnya' };
    }

    const currentSub = getStudentSubmissions(classId, taskId, currentUser.id);
    if (!currentSub) {
      return { success: false, message: 'Tidak ada pengumpulan tugas' };
    }
    if (currentSub.status === 'completed') {
      return { success: false, message: 'Tugas sudah selesai dan tidak bisa dihapus' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);

      setClassSubmissions(prev => {
        const nextSubmissions = { ...prev };
        const nextClassSubs = { ...(nextSubmissions[normalizedClassId] || {}) };
        const nextTaskSubs = { ...(nextClassSubs[normalizedTaskId] || {}) };

        delete nextTaskSubs[currentUser.id];

        nextClassSubs[normalizedTaskId] = nextTaskSubs;
        nextSubmissions[normalizedClassId] = nextClassSubs;
        return nextSubmissions;
      });

      return { success: true };
    } catch (error) {
      console.error('deleteStudentSubmission error:', error);
      return { success: false, message: 'Gagal menghapus tugas' };
    }
  };

  const teacherDeleteSubmission = async (classId, taskId, studentId) => {
    if (!currentUser || currentUser.role !== 'guru') {
      return { success: false, message: 'Hanya guru yang dapat menghapus pengumpulan siswa' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);
      const normalizedStudentId = Number(studentId);

      setClassSubmissions(prev => {
        const classSubs = prev[normalizedClassId] || {};
        const taskSubs = classSubs[normalizedTaskId] ? { ...classSubs[normalizedTaskId] } : {};
        const nextTaskSubs = { ...taskSubs };
        delete nextTaskSubs[normalizedStudentId];
        return {
          ...prev,
          [normalizedClassId]: {
            ...classSubs,
            [normalizedTaskId]: nextTaskSubs
          }
        };
      });

      return { success: true };
    } catch (error) {
      return { success: false, message: 'Gagal menghapus pengumpulan siswa' };
    }
  };

  const editClassPost = async (classId, postId, updatedData) => {
    try {
      const normalizedClassId = Number(classId);

      let processedMedia = updatedData.media;

      // If we need to process new base64 strings or files, we would do it here. 
      // Assuming updatedData.media is already properly formatted.

      setClassPosts(prev => {
        const currentPosts = prev[normalizedClassId] || [];
        return {
          ...prev,
          [normalizedClassId]: currentPosts.map(post => {
            if (post.id === postId) {
              return {
                ...post,
                ...updatedData,
                media: processedMedia,
                editedAt: makeTimestamp()
              };
            }
            return post;
          })
        };
      });

      return { success: true };
    } catch (error) {
      console.error('Error editing post:', error);
      return { success: false, message: 'Gagal mengedit post' };
    }
  };

  const addFeedback = async (classId, taskId, studentId, feedbackText, grade) => {
    if (!currentUser || currentUser.role !== 'guru') {
      return { success: false, message: 'Hanya guru yang dapat memberikan feedback' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);
      const normalizedStudentId = Number(studentId);

      const currentSub = getStudentSubmissions(classId, taskId, studentId);
      if (!currentSub) {
        return { success: false, message: 'Pengumpulan siswa tidak ditemukan' };
      }

      setClassSubmissions(prev => {
        const classSubs = prev[normalizedClassId] || {};
        const taskSubs = classSubs[normalizedTaskId] || {};
        return {
          ...prev,
          [normalizedClassId]: {
            ...classSubs,
            [normalizedTaskId]: {
              ...taskSubs,
              [normalizedStudentId]: {
                ...currentSub,
                feedback: feedbackText,
                grade: grade !== undefined ? grade : currentSub.grade
              }
            }
          }
        };
      });

      return { success: true };
    } catch (error) {
      console.error('addFeedback error:', error);
      return { success: false, message: 'Gagal menyimpan feedback' };
    }
  };

  const getTaskStats = (classId, taskId) => {
    const normalizedClassId = Number(classId);
    const normalizedTaskId = Number(taskId);
    const taskSubs = classSubmissions[normalizedClassId]?.[normalizedTaskId] || {};
    const submissions = Object.values(taskSubs);

    return {
      totalSubs: submissions.length,
      completedCount: submissions.filter(sub => sub.status === 'completed').length,
      lateCount: submissions.filter(sub => sub.isLate).length,
      feedbackSentCount: submissions.filter(sub => sub.feedback && sub.feedback.trim()).length
    };
  };

  const bulkAddFeedback = async (classId, taskId, feedbackText) => {
    if (!currentUser || currentUser.role !== 'guru') {
      return { success: false, message: 'Hanya guru yang dapat memberikan feedback' };
    }
    if (!feedbackText.trim()) {
      return { success: false, message: 'Feedback tidak boleh kosong' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);
      const taskSubs = classSubmissions[normalizedClassId]?.[normalizedTaskId] || {};

      const updatedTaskSubs = {};
      Object.entries(taskSubs).forEach(([studentId, sub]) => {
        updatedTaskSubs[studentId] = {
          ...sub,
          feedback: feedbackText
        };
      });

      setClassSubmissions(prev => ({
        ...prev,
        [normalizedClassId]: {
          ...prev[normalizedClassId],
          [normalizedTaskId]: updatedTaskSubs
        }
      }));

      return { success: true, affected: Object.keys(updatedTaskSubs).length };
    } catch (error) {
      console.error('bulkAddFeedback error:', error);
      return { success: false, message: 'Gagal mengirim feedback' };
    }
  };

  const deleteAllTaskSubmissions = async (classId, taskId) => {
    if (!currentUser || currentUser.role !== 'guru') {
      return { success: false, message: 'Hanya guru yang dapat menghapus pengumpulan' };
    }

    try {
      const normalizedClassId = Number(classId);
      const normalizedTaskId = Number(taskId);

      setClassSubmissions(prev => {
        const classSubs = { ...prev[normalizedClassId] || {} };
        delete classSubs[normalizedTaskId];
        return {
          ...prev,
          [normalizedClassId]: classSubs
        };
      });

      return { success: true };
    } catch (error) {
      console.error('deleteAllTaskSubmissions error:', error);
      return { success: false, message: 'Gagal menghapus pengumpulan' };
    }
  };

  const listTaskSubmissions = (classId, taskId) => {
    const normalizedClassId = Number(classId);
    const normalizedTaskId = Number(taskId);
    const taskSubs = classSubmissions[normalizedClassId]?.[normalizedTaskId] || {};
    return Object.entries(taskSubs).map(([studentId, sub]) => ({
      studentId: Number(studentId),
      ...sub
    }));
  };

  const downloadFile = (mediaItem) => {
    if (mediaItem.type === 'link') {
      window.open(mediaItem.url, '_blank');
      return;
    }
    if (mediaItem.content) {
      const byteStr = atob(mediaItem.content.split(',')[1]);
      const mimeStr = mediaItem.content.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteStr.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteStr.length; i++) {
        ia[i] = byteStr.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeStr });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = mediaItem.name;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const deleteClass = (id) => {
    setClasses(prev => prev.filter(cls => cls.id !== id));
    setStudentClasses(prev =>
      Object.fromEntries(
        Object.entries(prev).map(([studentId, classIds]) => [
          studentId,
          classIds.filter(classId => Number(classId) !== Number(id))
        ])
      )
    );
    setClassPosts(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setClassMessages(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setClassSchedules(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setClassMeets(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setClassSubmissions(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setAiChats(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setCalendarEvents(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    return { success: true };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        userRole,
        setUserRole,
        activeMapel,
        setActiveMapel,
        activeChannel,
        setActiveChannel,
        homeView,
        setHomeView,
        classes,
        joinableClasses,
        addClass,
        joinClass,
        deleteClass,
        mapels,
        channels,
        currentClass,
        currentPosts,
        currentMessages,
        currentSchedule,
        currentMeet,
        currentAiMessages,
        currentSubmissions,
        currentCalendarEvents,
        currentStudents,
        upcomingTasks,
        latestNotification,
        addClassPost,
        editClassPost,
        deleteClassPost,
        sendClassMessage,
        updateClassSchedule,
        deleteClassSchedule,
        editClassSchedule,
        toggleClassMeet,
        sendAiMessage,
        submitAssignment,
        editStudentSubmission,
        deleteStudentSubmission,
        teacherDeleteSubmission,
        addFeedback,
        bulkAddFeedback,
        deleteAllTaskSubmissions,
        getTaskStats,
        isSubmissionLate,
        formatDeadlineDate,
        editClassMessage,
        deleteClassMessage,
        editAiMessage,
        deleteAiMessage,
        getStudentSubmissions,
        getSubmissionStatus,
        listTaskSubmissions,
        addCalendarEvent,
        openTaskFromSidebar,
        openNotificationTarget,
        openAiChat,
        closeAiChat,
        isGlobalAiOpen,
        globalAiChat,
        selectClassroomHome,
        selectUpcomingTasksHome,
        selectScheduleHome,
        classSchedules,
        isSettingsOpen,
        setIsSettingsOpen,
        aiChats,
        setAiChats,
        aiState,
        setAiState,
        aiPersona,
        setAiPersona,
        userNotes,
        setUserNotes,
        aiAlerts,
        setAiAlerts,
        localAnnouncements,
        setLocalAnnouncements,
        dismissedAlertIds,
        setDismissedAlertIds,
        dismissAlert,
        downloadFile,
        generateRandomMeetLink,
        scheduledMeets,
        addScheduledMeet,
        deleteScheduledMeet,
        pinnedPosts,
        setPinnedPosts,
        starredPosts,
        setStarredPosts,
        pinPost: (classId, postId) => {
          setPinnedPosts(prev => {
            const current = prev[classId] || [];
            if (current.includes(postId)) return prev;
            const next = [postId, ...current].slice(0, 3);
            return { ...prev, [classId]: next };
          });
        },
        unpinPost: (classId, postId) => {
          setPinnedPosts(prev => {
            const current = prev[classId] || [];
            return { ...prev, [classId]: current.filter(id => id !== postId) };
          });
        },
        starPost: (postId) => {
          setStarredPosts(prev => (prev.includes(postId) ? prev : [...prev, postId]));
        },
        unstarPost: (postId) => {
          setStarredPosts(prev => prev.filter(id => id !== postId));
        },
        addReaction: (classId, postId, emoji) => {
          setClassPosts(prev => {
            const posts = prev[classId] || [];
            return {
              ...prev,
              [classId]: posts.map(p => {
                if (p.id === postId) {
                  const reactions = p.reactions || [];
                  const existing = reactions.find(r => r.emoji === emoji);
                  if (existing) {
                    return {
                      ...p,
                      reactions: reactions.map(r => (r.emoji === emoji ? { ...r, count: r.count + 1 } : r))
                    };
                  }
                  return { ...p, reactions: [...reactions, { emoji, count: 1 }] };
                }
                return p;
              })
            };
          });
        },
        copyPost: (postId) => {
          let postToCopy = null;
          Object.values(classPosts).forEach(posts => {
            const found = posts.find(p => p.id === postId);
            if (found) postToCopy = found;
          });
          if (postToCopy) {
            const text = `${postToCopy.title}\n\n${postToCopy.content}`;
            navigator.clipboard.writeText(text);
            return { success: true };
          }
          return { success: false };
        },
        deleteCalendarEvent,
        joinedClassIds
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
