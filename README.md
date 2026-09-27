# 📚 Wibsqii — Platform E-Learning dengan AI Assistant

> 🔴 **Live Demo:** [wibsqi.vercel.app](https://wibsqi.vercel.app) · **Repo:** [github.com/Victor-Angenius/wibsqi](https://github.com/Victor-Angenius/wibsqi) · **Konteks:** Proyek Lomba Agentic AI UBM

Wibsqii adalah **platform e-learning berbasis web** dengan tampilan dan pengalaman mirip **Discord**, dibangun menggunakan **React + Vite**. Platform ini menghubungkan **Admin, Guru, dan Siswa** dalam satu ruang belajar digital yang dilengkapi **AI Assistant (Wibsqi AI)** berbasis **Google Gemini** — mulai dari manajemen kelas, tugas, chat kelas, jadwal, video meet, hingga kalender dan catatan pribadi.

---

## 📋 Daftar Isi

- [Tentang Website](#-tentang-website)
- [Fitur Utama](#-fitur-utama)
- [Role & Hak Akses](#-role--hak-akses)
- [Alur Kerja Aplikasi](#-alur-kerja-aplikasi)
- [Struktur Project](#-struktur-project)
- ["Database" & Penyimpanan Data](#-database--penyimpanan-data)
- [Cara Setup](#️-cara-setup)
- [Cara Menjalankan](#-cara-menjalankan)
- [Akun Demo Bawaan](#-akun-demo-bawaan)
- [GitHub & Hosting (Vercel)](#-github--hosting-vercel)
- [Catatan & Keterbatasan](#️-catatan--keterbatasan)

---

## 💡 Tentang Website

Wibsqii dirancang seperti aplikasi chat/komunitas modern (ala Discord), tetapi dikhususkan untuk kebutuhan sekolah:

| Aspek | Keterangan |
|---|---|
| **Nama** | Wibsqii |
| **Tipe** | Frontend SPA (Single Page Application) |
| **Stack** | React 19 + Vite 8 + React Router 7 |
| **AI** | Google Gemini 2.5 Flash API |
| **Backend** | ❌ Tidak ada (100% client-side) |
| **Penyimpanan** | Browser `localStorage` |
| **Repository** | [github.com/Victor-Angenius/wibsqi](https://github.com/Victor-Angenius/wibsqi) (private) |
| **Hosting** | 🟢 [Vercel](https://vercel.com) — project `wibsqi`, auto-deploy dari branch `master` |
| **Live Demo** | [wibsqi.vercel.app](https://wibsqi.vercel.app) |
| **Bahasa UI** | Indonesia |

Karena tidak ada backend, seluruh data (user, kelas, tugas, chat, dll) tersimpan di **browser masing-masing pengguna**, sehingga sangat cocok untuk **demo, prototipe, tugas sekolah/kuliah, atau Uji Coba Produk**.

---

## ✨ Fitur Utama

### 🏫 Manajemen Kelas
- Guru dapat **membuat kelas** (matkul) beserta deskripsi.
- Siswa dapat **bergabung ke kelas** yang tersedia.
- Admin melihat **statistik semua user & kelas**.
- Setiap kelas punya **channel** ala Discord: `Classroom`, `Chat Kelas`, `Peserta Kelas`, dan `Video Meet`.

### 📝 Classroom (Tugas & Pengumuman)
- Guru memposting **tugas (assignment)** lengkap dengan **deadline** atau **pengumuman (announcement)**.
- Siswa mengumpulkan tugas berupa **teks dan/atau file** (dikonversi ke Base64).
- Guru memberikan **feedback** dan melihat status pengumpulan (tepat waktu / terlambat).
- Tugas bisa di-**pin** atau di-**star** (bookmark).

### 💬 Chat Kelas
- Chat real-time sederhana antar anggota kelas (guru & siswa) per kelas.
- Lampiran gambar dengan **lightbox viewer**.

### 📅 Jadwal, Kalender & Meet
- Guru mengatur **jadwal rutin kelas** (hari, jam, lokasi, catatan).
- **Kalender** berisi event kelas + **catatan pribadi** per user.
- Guru dapat **memulai Video Meet** (generate link Google Meet acak) — siswa mendapat notifikasi "Meet Aktif".
- **Jadwal meet** bisa diatur sebelumnya, dengan reminder otomatis 15 menit sebelum mulai.

### 🤖 Wibsqi AI (Gemini)
- **AI Assistant global** (melayang di semua halaman) & **AI per kelas** di channel chat.
- AI mendapat **konteks kelas**: daftar tugas, pengumuman, jadwal, jumlah siswa, status meet, dan catatan pribadi user — jadi jawabannya relevan dengan kelas yang sedang dibuka.
- AI bisa **eksekusi perintah** lewat marker khusus di balasannya:
  - `[ADD_CALENDAR|YYYY-MM-DD|Judul|Detail]` → tambah event kalender
  - `[ADD_NOTE|Isi]` → tambah catatan pribadi
  - `[START_MEET|Catatan]` → mulai meet (khusus guru)
  - `[SCHEDULE_MEET|YYYY-MM-DD|Jam|Judul]` → jadwalkan meet (khusus guru)
  - `[ADD_SCHEDULE|Hari|JamMulai|JamSelesai|Judul|Lokasi|Catatan]` → tambah jadwal kelas (khusus guru)
  - `[END_MEET]` → akhiri meet (khusus guru)
- **Proactive AI Engine**: memberi notifikasi proaktif — reminder deadline (≤48 jam), tugas/pengumuman baru (≤2 jam), meet akan dimulai (≤15 menit), submission baru masuk (untuk guru), dll.
- **AI Avatar** yang berubah ekspresi sesuai state (`idle` / `responding` / `speaking`) dengan **Text-to-Speech** (Web Speech API) + pengaturan persona (gambar, suara, pitch, rate) per user.
- AI memiliki keahlian spesifik per mapel (Matematika, Pemrograman, Sejarah, dsb) yang memengaruhi gaya jawaban/tipsnya.

### 👤 Profil & Lain-lain
- Edit profil: **avatar (dengan cropper)**, bio, hobi, jurusan, kelas, mapel, **jam konsultasi guru (availability)**.
- **Notification banner** global dengan prioritas (Meet Live > Post Baru > AI Alert > Post Lama).
- **Sinkronisasi antar-tab** di browser yang sama via event `storage`.
- **Error Boundary** agar aplikasi tidak crash total saat ada error render.

---

## 👥 Role & Hak Akses

| Role | Kemampuan |
|---|---|
| **Admin** | Kelola semua user (tambah, edit, hapus, reset avatar), lihat statistik user (admin/guru/siswa), kelola kelas. |
| **Guru** | Buat & kelola kelas, posting tugas/pengumuman, nilai & beri feedback, mulai/jadwalkan meet, atur jadwal kelas, atur jam konsultasi. |
| **Siswa** | Join kelas, lihat & kumpulkan tugas, chat kelas, lihat jadwal/kalender, gabung meet, gunakan AI, buat catatan pribadi. |

Routing dijaga: halaman `/admin` hanya bisa diakses role `admin`, dst. Jika belum login atau role tidak sesuai, otomatis diarahkan ke `/login`.

---

## 🔄 Alur Kerja Aplikasi

### 1. Alur Autentikasi

```
Buka Website (/) 
   │
   ▼
Redirect ke /login
   │
   ├── Login (pilih tab role: Siswa/Guru/Admin) ──► validasi ke daftar user (localStorage)
   │        │
   │        ▼ sukses
   │   Simpan currentUser ──► redirect sesuai role:
   │        • admin → /admin
   │        • guru  → /guru
   │        • siswa → /siswa
   │
   └── Register ──► isi data + pilih role ──► akun disimpan ke localStorage ──► kembali ke /login
```

### 2. Alur Proses Belajar Mengajar

```
GURU                              SISWA
─────                             ─────
Buat kelas (/guru)                Join kelas yang tersedia (/siswa)
   │                                 │
Post tugas/pengumuman  ──────────► Menerima notifikasi + lihat di Classroom
Atur jadwal & meet                    │
   │                              Kerjakan & kumpulkan tugas (teks/file)
Nilai + beri feedback    ◄──────── Kumpulan masuk ke submissions
   │                                 │
Mulai Video Meet       ──────────► Notifikasi "Meet Aktif" → gabung
   │                                 │
Jawab chat kelas       ◄─────────► Chat & tanya ke Wibsqi AI
```

### 3. Alur Kerja AI (sendAiMessage)

```
User kirim pertanyaan
   │
   ▼
generatePrompt() → rakit konteks:
   profil user + data kelas (tugas, jadwal, meet, siswa, chat) + catatan pribadi
   │
   ▼
POST ke Gemini API (gemini-2.5-flash)
   │
   ▼
AI Command Parser → cek marker [ADD_CALENDAR] / [START_MEET] / dst.
   │                                │
   ▼ ada marker                     ▼ tidak ada
Eksekusi aksi di aplikasi        Tampilkan jawaban biasa
(tambah event, buka meet, dll)
```

### 4. Alur Penyimpanan (setiap perubahan state)

```
Aksi user (post tugas, kirim chat, dll)
   │
   ▼
Update state React (useState)
   │
   ▼
useEffect tersambung ke state → JSON.stringify → localStorage.setItem('wibsqi_*')
   │
   ▼
Tab lain mendeteksi perubahan (event 'storage') → state ikut ter-update (sinkron antar tab)
```

---

## 📁 Struktur Project

```
wibsqii/
├── index.html                  # Entry HTML (title: Wibsqi, favicon, root div)
├── package.json                # Dependensi & script npm
├── vite.config.js              # Konfigurasi Vite (base '/', CSP header, PostCSS)
├── vercel.json                 # Rewrite semua route → index.html (SPA di Vercel)
├── eslint.config.js            # Konfigurasi ESLint
├── .env                        # API key (TIDAK di-commit ke git)
│
└── src/
    ├── main.jsx                # Entry React: render <App/> dalam AuthProvider + AppProvider
    ├── App.jsx                 # Definisi semua route (React Router)
    ├── App.css / index.css     # Style global
    │
    ├── context/                # 🔑 Otak aplikasi (state global + penyimpanan)
    │   ├── AuthContext.jsx     #   Auth & manajemen user (login/register/CRUD user)
    │   └── AppContext.jsx      #   Kelas, post, chat, jadwal, meet, AI, kalender,
    │                           #   submissions, notifikasi, alert, persona AI
    │
    ├── pages/                  # Halaman (1 route = 1 folder file)
    │   ├── Login.jsx/.css      #   /login   — form login dengan tab role
    │   ├── Register.jsx/.css   #   /register — pendaftaran akun baru
    │   ├── Dashboard.jsx       #   /app     — router per role (redirect)
    │   ├── Admin.jsx/.css      #   /admin   — panel kelola user & kelas
    │   ├── Guru.jsx/.css       #   /guru    — dashboard guru
    │   └── Siswa.jsx/.css      #   /siswa   — dashboard siswa
    │
    ├── components/             # Komponen reusable UI
    │   ├── ServerSidebar.jsx   #   Sidebar kiri: daftar kelas (ikon server ala Discord)
    │   ├── ChannelSidebar.jsx  #   Sidebar channel: Classroom/Chat/Peserta/Meet
    │   ├── MainContent.jsx     #   Konten utama: post, chat, meet, jadwal, AI chat
    │   ├── RightSidebar.jsx    #   Panel kanan: profil, tugas mendatang, kalender
    │   ├── UserPanel.jsx       #   Panel user bawah sidebar (profil + logout)
    │   ├── GlobalAiChat.jsx    #   Jendela chat AI global (melayang)
    │   ├── AIAvatar.jsx        #   Avatar AI animasi (idle/responding/speaking) + TTS
    │   ├── AIPersonaSettings.jsx # Pengaturan persona AI (gambar, suara, pitch, rate)
    │   ├── NotificationBanner.jsx # Banner notifikasi global
    │   ├── AssignmentSubmitModal.jsx # Modal kumpul tugas (siswa)
    │   ├── TeacherSubmissionsModal.jsx # Modal lihat submission (guru)
    │   ├── PhotoCropper.jsx    #   Crop foto profil (react-draggable)
    │   ├── MediaLightbox.jsx / AvatarLightbox.jsx # Viewer gambar
    │   └── ErrorBoundary.jsx   #   Penanganan error render
    │
    └── assets/                 # Aset statis (gambar, dll)
```

### Daftar Route

| Route | Halaman | Akses |
|---|---|---|
| `/` | Redirect → `/login` | Publik |
| `/login` | Halaman Login | Publik |
| `/register` | Halaman Register | Publik |
| `/app` | Dashboard (redirect otomatis sesuai role) | Harus login |
| `/admin` | Panel Admin | Hanya `admin` |
| `/guru` | Dashboard Guru | Hanya `guru` |
| `/siswa` | Dashboard Siswa | Hanya `siswa` |
| `*` | (Route tak dikenal) Redirect → `/login` | — |

---

## 🗄️ "Database" & Penyimpanan Data

> ⚠️ **Aplikasi ini TIDAK memakai database server** (bukan MySQL/PostgreSQL/MongoDB). Semua data disimpan di **`localStorage` browser** dalam bentuk **JSON string**. Artinya data hanya ada di perangkat/browser tempat kamu mendaftar/mengisi data.

### Skema Data Utama

**1. User** (`wibsqi_users`)
```json
{
  "id": 2,
  "username": "guru1",
  "password": "guru123",
  "name": "Pak Guru",
  "role": "guru",              // "admin" | "guru" | "siswa"
  "email": "guru@wibsqi.com",
  "nip": "123456789",          // khusus guru
  "nis": "12345",              // khusus siswa
  "bio": "...", "subject": "...", "hobbies": "...",
  "major": "...", "className": "...",
  "availability": [{ "id": 1, "day": "Senin", "startTime": "13:00", "endTime": "15:00" }],
  "avatar": "https://ui-avatars.com/api/?name=Pak+Guru&background=random&color=fff"
}
```
Sesi login aktif disimpan terpisah di `wibsqi_currentUser`.

**2. Kelas** (`wibsqi_classes`)
```json
{ "id": 1, "name": "Matematika", "description": "Kelas Matematika tahun 2026", "guruId": 2, "guruName": "Pak Guru" }
```

**3. Relasi Siswa ↔ Kelas** (`wibsqi_student_classes`)
```json
{ "3": [1, 2, 3] }   // userId 3 tergabung di kelas id 1, 2, 3
```

**4. Post Kelas** (`wibsqi_class_posts`) — dipetakan per `classId`
```json
{
  "1": [
    { "id": 101, "type": "assignment", "title": "Latihan Aljabar", "content": "...",
      "authorId": 2, "authorName": "Pak Guru", "createdAt": "27 April 2026 08:00",
      "dueDate": "28 April 2026 23:59" }
  ]
}
```

**5. Submission Tugas** (`wibsqi_class_submissions`) — `classId → postId → studentId`
```json
{
  "1": { "101": { "3": {
    "text": "Berikut jawaban soal 1-10...",
    "files": [{ "name": "soal_aljabar.pdf", "content": "data:application/pdf;base64,..." }],
    "submittedAt": "27 April 2026 16:30", "status": "submitted", "isLate": false, "feedback": ""
  }}}
}
```

**6. Data lainnya (pola sama, JSON per kelas/per user)**

| Key localStorage | Isi |
|---|---|
| `wibsqi_class_messages` | Chat per kelas |
| `wibsqi_class_schedules` | Jadwal rutin per kelas |
| `wibsqi_class_meets` | Status meet live per kelas |
| `wibsqi_scheduled_meets` | Meet yang dijadwalkan per kelas |
| `wibsqi_calendar_events` | Event kalender per kelas |
| `wibsqi_ai_chats` | Riwayat AI chat per kelas |
| `wibsqi_pinned_posts` / `wibsqi_starred_posts` | Post di-pin / di-star |
| `wibsqi_meet_announcements` | Pengumuman/antrian notifikasi |
| `wibsqi_personal_calendar_notes` | Catatan kalender pribadi |
| `wibsqi_global_ai_chat_{userId}` | Chat AI global per user |
| `wibsqi_ai_persona_{userId}` | Persona/avatar AI per user |
| `wibsqi_user_notes_{userId}` | Catatan pribadi per user |
| `wibsqi_ai_alerts_{userId}` | Notifikasi proaktif AI per user |
| `wibsqi_dismissed_alerts_{userId}` | Notifikasi yang sudah ditutup |

### ⚙️ Cara Kerjanya

1. **Inisialisasi** — saat pertama kali (belum ada data di localStorage), aplikasi mengisi data awal (seed): 3 akun demo, 3 kelas contoh, beberapa post/chat/jadwal.
2. **Setiap perubahan state** → otomatis ditulis ke localStorage via `useEffect`.
3. **Saat load** → data dibaca kembali dari localStorage, jadi data "persisten" walaupun halaman di-refresh.
4. **Sinkron antar tab** — komponen mendengarkan event `storage`, sehingga membuka 2 tab (misal 1 guru & 1 siswa) di browser yang sama akan saling tersinkron secara real-time.

> 💡 **Tips demo:** buka 2 jendela browser berdampingan — login sebagai `guru1` di satu jendela dan `siswa1` di jendela lain — maka posting tugas/meet/notifikasi akan terlihat saling terhubung. Untuk reset total data, jalankan `localStorage.clear()` di DevTools console lalu refresh.

---

## 🛠️ Cara Setup

### Prasyarat
- **Node.js** versi 18 atau lebih baru (cek dengan `node -v`)
- **npm** (sudah bawaan Node.js)
- **API Key Google Gemini** (gratis) — untuk fitur AI:
  1. Buka [Google AI Studio](https://aistudio.google.com/)
  2. Login dengan akun Google → klik **"Get API Key"** → **"Create API Key"**
  3. Salin API key yang dihasilkan

### Langkah Instalasi

```bash
# 1. Clone repository ini
git clone <url-repo>
cd wibsqii

# 2. Install semua dependensi
npm install
```

### Konfigurasi Environment Variable

Buat file bernama **`.env`** di folder root project (sejajar `package.json`):

```env
VITE_GEMINI_API_KEY=isi_api_key_gemini_kamu_di_sini
```

> ⚠️ Tanpa file ini aplikasi **tetap bisa jalan**, tetapi fitur AI akan membalas: *"API Key Gemini belum dikonfigurasi..."*. Semua fitur non-AI (kelas, tugas, chat, meet, dll) tidak terpengaruh.
>
> 🔒 **Catatan keamanan:** saat ini file `.env` masih ikut ter-commit ke repository (`.gitignore` belum mencakupnya). Karena repo bersifat **private** risikonya terbatas, tetapi jika repo akan dibuat publik: hapus `.env` dari tracking (`git rm --cached .env`), tambahkan `.env` ke `.gitignore`, lalu **regenerate API key** Gemini karena key lama sudah terekspos di riwayat Git.

---

## ▶️ Cara Menjalankan

### Mode Development

```bash
npm run dev
```

Buka browser ke alamat yang muncul (biasanya `http://localhost:5173`). Fitur *hot reload* aktif — perubahan kode langsung terlihat tanpa refresh.

### Build untuk Produksi

```bash
npm run build      # hasil build ada di folder dist/
npm run preview    # jalankan hasil build secara lokal untuk preview
```

### Script Lainnya

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan server development Vite |
| `npm run build` | Build produksi ke folder `dist/` |
| `npm run preview` | Preview hasil build secara lokal |
| `npm run lint` | Cek kualitas kode dengan ESLint |
| `npm run deploy` | Deploy ke GitHub Pages (`predeploy` otomatis build dulu) |

---

## 🔑 Akun Demo Bawaan

Gunakan akun berikut untuk mencoba (tersedia saat data masih "baru"/belum diubah):

| Role | Username | Password |
|---|---|---|
| 👨‍💼 Admin | `admin` | `admin123` |
| 👨‍🏫 Guru | `guru1` | `guru123` |
| 👨‍🎓 Siswa | `siswa1` | `siswa123` |

> Atau daftarkan akun baru sendiri lewat halaman **Register**. Akun demo ini bisa dihapus lewat panel Admin.

---

## 🚀 GitHub & Hosting (Vercel)

### 📦 Repository GitHub

Project ini dikelola di GitHub (repository **private**):

> **https://github.com/Victor-Angenius/wibsqi**

- **Deskripsi repo:** *"Proyek Lomba Agentic AI UBM"*
- **Branch utama:** `master` (satu-satunya branch aktif)
- **Isi repo:** source code (`src/`), aset statis (`public/`), konfigurasi build & hosting (`vite.config.js`, `vercel.json`, `eslint.config.js`), dokumentasi (`README.md`)
- File `vercel.json` ikut ter-track di repo, jadi siapa pun yang clone project ini langsung punya konfigurasi hosting-nya
- Statistik repo, riwayat commit, dan activity bisa dilihat di tab **Insights** GitHub

Alur kerja Git sehari-hari:

```bash
git add .
git commit -m "deskripsi perubahan"
git push origin master   # otomatis trigger deploy ulang di Vercel
```

### 🌐 Hosting di Vercel

Website ini **dihosting di [Vercel](https://vercel.com)** pada project **`wibsqi`** (plan *Hobby*), terhubung langsung ke repository GitHub di atas:

- **URL produksi:** [https://wibsqi.vercel.app](https://wibsqi.vercel.app)
- **Sumber deploy:** branch `master` — setiap `git push` ke `master` otomatis di-build & dideploy (alur CI/CD bawaan Vercel)
- **Preview URL:** setiap deploy juga mendapat URL unik sementara (mis. `wibsqi-xxxxx-victor-angenius.vercel.app`) untuk mengecek versi sebelum masuk produksi
- **Dashboard:** riwayat deployment, log build, observability, dan tombol **Instant Rollback** tersedia di [vercel.com/victor-angenius/wibsqi](https://vercel.com/victor-angenius/wibsqi)

> 📌 Di tab **About** pada halaman GitHub, domain produksi tercatat `wibsqi-agentic-ai-ubm.vercel.app` (URL deployment lama). Domain resmi yang aktif saat ini adalah **wibsqi.vercel.app** — update link di About GitHub jika ingin konsisten.

Konfigurasi routing-nya disiapkan lewat file `vercel.json` di root project:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Rewrite ini **wajib** untuk SPA: tanpa itu, refresh di route seperti `/guru` atau `/siswa` akan menghasilkan 404, karena Vercel mencari file fisik yang tidak ada. Dengan rewrite, semua route diteruskan ke `index.html` lalu React Router yang mengambil alih.

#### Cara Deploy ke Vercel (dua opsi)

**Opsi 1 — via Dashboard (otomatis, direkomendasikan):**
1. Push project ke GitHub repo.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repo `Victor-Angenius/wibsqi`.
3. Framework Preset terdeteksi otomatis sebagai **Vite** (build command: `npm run build`, output: `dist`).
4. Di bagian **Environment Variables**, tambahkan:
   | Key | Value |
   |---|---|
   | `VITE_GEMINI_API_KEY` | API key Gemini kamu |
5. Klik **Deploy**. Setiap `git push` ke `master` berikutnya akan **otomatis redeploy** — inilah setup yang dipakai project ini saat ini.

**Opsi 2 — via Vercel CLI:**
```bash
npm i -g vercel
vercel          # deploy preview
vercel --prod   # deploy ke production
```

> ⚠️ **Penting:** karena API key disimpan sebagai environment variable di Vercel (bukan di commit), fitur AI tetap jalan di hosting tanpa membocorkan `.env` di repo.

#### Alternatif: GitHub Pages

Script deploy ke GitHub Pages masih tersedia di `package.json` — menjalankannya akan otomatis membuat/memperbarui branch `gh-pages`:
```bash
npm run deploy
```
> Catatan: `homepage` di `package.json` menunjuk ke `https://Victor-Angenius.github.io/` (domain root user). Jika ingin deploy ke subpath project, ubah `base` di `vite.config.js` menjadi `'/wibsqi/'` dan sesuaikan `homepage`. Untuk SPA + React Router, GitHub Pages juga butuh trik rewrite 404 (salin `index.html` ke `404.html`), yang sudah ditangani Vercel secara otomatis — karena itu **Vercel adalah opsi utama**.

---

## ⚠️ Catatan & Keterbatasan

Karena aplikasi ini 100% client-side (tanpa backend), ada beberapa hal yang perlu diketahui, terutama jika ingin dipakai di lingkungan nyata:

1. **Data hanya ada di satu browser** — data tidak terkirim antar perangkat/komputer berbeda. Dua orang di komputer berbeda tidak melihat data masing-masing (kecuali dibagikan lewat satu perangkat).
2. **Password disimpan polos (plain text)** di localStorage — **jangan** pakai password asli. Untuk produksi, wajib pakai backend + hashing (bcrypt).
3. **API key Gemini terekspos di sisi klien** (prefix `VITE_` selalu ikut ter-bundle). Untuk produksi, gunakan backend proxy agar API key tidak terlihat publik.
4. **Batas ukuran localStorage ±5–10 MB** — aplikasi sudah otomatis memangkas post/submission terlama jika mendekati limit, tapi jangan kirim file terlalu besar/terlalu banyak.
5. **Tidak ada session server / enkripsi token** — "login" hanya berupa flag `currentUser` di localStorage, mudah dimanipulasi lewat DevTools.
6. **Roadmap ideal ke produksi:** tambahkan backend (mis. Supabase/Firebase/Express + database sungguhan) untuk auth yang aman, storage file, dan sinkronisasi data lintas perangkat.

---

## 🧰 Teknologi yang Dipakai

| Teknologi | Versi | Fungsi |
|---|---|---|
| [React](https://react.dev) | ^19.2 | Library UI |
| [Vite](https://vite.dev) | ^8.0 | Build tool & dev server |
| [React Router DOM](https://reactrouter.com) | ^7.14 | Routing SPA |
| [lucide-react](https://lucide.dev) | ^1.8 | Ikon |
| [react-draggable](https://www.npmjs.com/package/react-draggable) | ^4.5 | Drag elemen (photo cropper) |
| [Google Gemini API](https://ai.google.dev) | gemini-2.5-flash | AI Assistant |
| Web Speech API | built-in | Text-to-Speech avatar AI |
| localStorage | built-in | "Database" client-side |
