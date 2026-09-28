# 📚 Wibsqi — Platform E-Learning dengan AI Assistant

> **Live Demo:** [wibsqi.vercel.app](https://wibsqi.vercel.app) · **Repo:** [github.com/Victor-Angenius/wibsqi](https://github.com/Victor-Angenius/wibsqi) · Proyek Lomba Agentic AI UBM

**Wibsqi** adalah platform e-learning berbasis web dengan tampilan mirip **Discord**, dibangun dengan **React + Vite**. Menghubungkan **Admin, Guru, dan Siswa** dalam satu ruang belajar digital lengkap dengan **AI Assistant (Wibsqi AI)** berbasis **Google Gemini**.

| Aspek | Keterangan |
|---|---|
| **Stack** | React 19 + Vite 8 + React Router 7 |
| **AI** | Google Gemini 3.8 Flash (+ fallback model otomatis) |
| **Backend** | ❌ 100% client-side |
| **Penyimpanan** | `localStorage` browser (JSON) |
| **Hosting** | Vercel — auto-deploy dari branch `master` |

---

## ✨ Fitur Utama

- 🏫 **Manajemen Kelas** — guru membuat kelas, siswa join; setiap kelas punya channel ala Discord (Classroom, Chat, Peserta, Video Meet).
- 📝 **Classroom** — guru posting tugas (dengan deadline) & pengumuman; siswa kumpulkan tugas (teks/file); guru memberi nilai & feedback.
- 💬 **Chat Kelas** — chat antar anggota kelas + lampiran gambar dengan lightbox.
- 📅 **Jadwal, Kalender & Meet** — jadwal rutin kelas, kalender event + catatan pribadi, video meet langsung (link Google Meet acak) dengan notifikasi, dan jadwal meet dengan reminder otomatis.
- 🤖 **Wibsqi AI (Gemini)** — AI global & per kelas yang memahami konteks kelas (tugas, jadwal, meet, siswa, catatan pribadi). Bisa **mengeksekusi perintah** lewat marker: `[ADD_CALENDAR]`, `[ADD_NOTE]`, `[START_MEET]`, `[SCHEDULE_MEET]`, `[ADD_SCHEDULE]`, `[END_MEET]`. Dilengkapi **Proactive AI** (reminder deadline & meet), **avatar AI** animasi + Text-to-Speech, dan **persona AI** yang bisa diatur.
- 👤 **Profil** — avatar dengan cropper, bio, hobi, jam konsultasi guru.
- 🔔 **Notifikasi** — banner prioritas (Meet Live > Post Baru > AI Alert) + sinkronisasi antar-tab via event `storage`.

### Role & Hak Akses

| Role | Kemampuan |
|---|---|
| **Admin** | Kelola semua user & kelas, lihat statistik. |
| **Guru** | Buat kelas, posting tugas/pengumuman, nilai, mulai/jadwalkan meet, atur jadwal. |
| **Siswa** | Join kelas, kumpulkan tugas, chat, lihat jadwal/kalender, gunakan AI. |

### Route

| Route | Halaman | Akses |
|---|---|---|
| `/login`, `/register` | Autentikasi | Publik |
| `/app` | Redirect otomatis sesuai role | Harus login |
| `/admin`, `/guru`, `/siswa` | Dashboard per role | Sesuai role |

---

## 🛠️ Cara Setup

**Prasyarat:** Node.js ≥ 18 dan npm.

```bash
# 1. Clone repo
git clone https://github.com/Victor-Angenius/wibsqi.git
cd wibsqi

# 2. Install dependensi
npm install

# 3. Buat file .env di folder root
echo "VITE_GEMINI_API_KEY=api_key_kamu" > .env

# 4. Jalankan
npm run dev
```

### Mendapatkan API Key Gemini (gratis)

1. Buka [Google AI Studio](https://aistudio.google.com/) → login akun Google.
2. Klik **Get API Key** → **Create API Key**.
3. Salin key ke file `.env` pada `VITE_GEMINI_API_KEY`.

> ⚠️ Tanpa `.env`, aplikasi tetap jalan tetapi AI membalas *"API Key Gemini belum dikonfigurasi"*. Fitur non-AI tidak terpengaruh.
> 🔒 File `.env` sudah masuk `.gitignore` dan **tidak** ikut ter-commit. API key di Vercel diatur terpisah lewat **Environment Variables**.

### Script npm

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server development (`localhost:5173`) |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Preview hasil build |
| `npm run lint` | Cek kualitas kode (ESLint) |

### 🔑 Akun Demo Bawaan

| Role | Username | Password |
|---|---|---|
| 👨‍💼 Admin | `admin` | `admin123` |
| 👨‍🏫 Guru | `guru1` | `guru123` |
| 👨‍🎓 Siswa | `siswa1` | `siswa123` |

> 💡 **Tips demo:** buka 2 tab browser berdampingan (1 login guru, 1 login siswa) — data saling tersinkron real-time. Reset total data: `localStorage.clear()` di console lalu refresh.

---

## 🚀 Deploy ke Vercel

Project ini terhubung ke GitHub (branch `master`) — setiap `git push` **otomatis deploy**.

1. Push repo ke GitHub.
2. Di [vercel.com](https://vercel.com) → **Add New Project** → pilih repo (preset **Vite** terdeteksi otomatis).
3. Tambahkan **Environment Variable**:
   | Key | Value |
   |---|---|
   | `VITE_GEMINI_API_KEY` | API key Gemini kamu |
4. **Deploy**. Routing SPA sudah ditangani `vercel.json` (rewrite semua route → `index.html`).

> ⚠️ Jika baru mengubah environment variable, lakukan **redeploy** agar nilai baru ter-bundle (env var dibaca saat build, bukan runtime).

---

## 🤖 Catatan Teknis AI

- Model yang dipakai: **`gemini-3.8-flash`** dengan **fallback otomatis** ke `gemini-flash-latest` → `gemini-2.5-flash` → `gemini-2.0-flash` jika model ternyata sudah di-retire (404), kuota habis (429), atau server overload (503) — jadi chatbot tidak mati hanya karena satu model bermasalah.
- Request dikirim ke `generativelanguage.googleapis.com/v1beta` dengan header `x-goog-api-key`.
- `thinkingConfig.thinkingBudget = 0` dipakai di model 2.5 agar kuota token tidak habis untuk proses internal.

---

## ⚠️ Keterbatasan

1. **Data hanya ada di satu browser** (localStorage) — tidak tersinkron antar perangkat.
2. **Password polos** di localStorage — jangan pakai password asli; produksi wajib backend + hashing.
3. **API key terekspos di klien** (prefix `VITE_` selalu ter-bundle) — untuk produksi gunakan backend proxy.

---

## 🧰 Teknologi

[React 19](https://react.dev) · [Vite 8](https://vite.dev) · [React Router 7](https://reactrouter.com) · [lucide-react](https://lucide.dev) · [react-draggable](https://www.npmjs.com/package/react-draggable) · [Google Gemini API](https://ai.google.dev) (`gemini-3.8-flash`) · Web Speech API (TTS) · localStorage
