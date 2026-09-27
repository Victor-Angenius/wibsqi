# TODO - Fix Hapus Pengumpulan (Guru -> Classroom -> Tugas -> Lihat Pengumpulan)

- [ ] Buat rencana perubahan berdasarkan analisis file terkait.
- [ ] Verifikasi penyebab error saat tombol hapus pengumpulan ditekan (alur state & fungsi konteks).
- [ ] Perbaiki implementasi `teacherDeleteSubmission` agar menghapus submission siswa dengan aman (hapus key, cleanup tugas bila kosong bila perlu).
- [ ] Perbaiki UI: tambahkan dialog konfirmasi + indikator loading + penanganan error yang tidak crash.
- [ ] Pastikan daftar pengumpulan ter-update otomatis setelah hapus tanpa refresh (cek dependency state yang memicu re-render).
- [ ] Rapikan struktur modal (pastikan tidak ada dua implementasi/komponen yang bentrok).
- [ ] Jalankan build/dev dan uji skenario: hapus submission tanpa feedback, hapus submission yang sudah dinilai, hapus pengumpulan disertai file/link.

