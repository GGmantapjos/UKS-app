# Panduan Pengguna & Alur Aplikasi UKS SMAN CMBBS

Dokumen ini menjelaskan alur kerja aplikasi, fitur utama untuk setiap peran, dan panduan teknis untuk pengaturan sistem backup.

---

## 1. Alur Aplikasi & Fitur Utama

Aplikasi ini menggunakan **Role-Based Access Control (RBAC)**. Setiap pengguna akan melihat fitur yang berbeda sesuai perannya.

### **A. Admin & Guru (Petugas UKS)**
Memiliki kendali penuh atas operasional UKS.
- **Dashboard:** Melihat ringkasan statistik, tren kunjungan, serta notifikasi stok obat menipis atau kadaluwarsa secara real-time.
- **Data Siswa:** Mengelola database siswa, melihat Kartu Kesehatan Digital, dan riwayat medis lengkap.
- **Inventaris Obat:** Mengelola stok obat, kategori, dan memantau tanggal kadaluwarsa.
- **Kunjungan:** Mencatat keluhan siswa, diagnosis, tindakan, dan pemberian obat.
- **Laporan:** Mengunduh rekapitulasi bulanan dalam format PDF.
- **Backup:** Melakukan sinkronisasi data ke Google Sheets secara manual atau berkala.

### **B. Siswa**
Fokus pada pemantauan kesehatan mandiri dan pelaporan cepat.
- **Portal Siswa:** Melihat profil kesehatan pribadi (Golongan Darah, Alergi, Riwayat Penyakit).
- **Riwayat Kunjungan:** Melihat catatan kunjungan UKS di masa lalu.
- **Lapor Keluhan:** Mengirimkan laporan keluhan (Sakit Kepala, Demam, dll) langsung kepada petugas UKS. Laporan ini akan muncul sebagai status "Pending" di Dashboard Admin.

### **C. Tamu (Guest)**
Untuk transparansi publik terbatas.
- **Portal Tamu:** Hanya bisa melihat log kunjungan yang terjadi **hari ini** saja. Tidak bisa melihat riwayat lama atau data pribadi siswa secara mendalam.

---

## 2. Cara Menentukan Peran (Role Management)

Secara default, setiap user yang mendaftar baru akan mendapatkan role `siswa`. Berikut cara mengubah peran seseorang menjadi `admin` atau `guru`:

### **Opsi A: Melalui SQL (Cara Tercepat)**
Ubah role user di tabel `profiles` melalui SQL Editor di Supabase:
```sql
UPDATE profiles 
SET role = 'admin' -- atau 'guru'
WHERE full_name = 'Nama Lengkap User';
```

### **Opsi B: Melalui Supabase Auth Metadata**
Aplikasi ini membaca metadata saat pendaftaran. Anda bisa mengatur metadata user di Supabase Dashboard (Auth -> Users) dengan struktur JSON:
```json
{
  "full_name": "Nama Anda",
  "role": "admin"
}
```

---

## 3. Panduan Setting Google Apps Script (Backup)

Fitur backup mengirimkan data dari database Supabase ke Google Spreadsheet Anda.

### **Langkah Instalasi:**
1. **Buat Spreadsheet Baru:** Buka Google Sheets dan buat file baru.
2. **Buka Apps Script:** Klik menu **Extensions** -> **Apps Script**.
3. **Tempel Kode:** Hapus kode yang ada dan tempelkan isi file [google-apps-script.js](file:///c:/Users/Ikhwah/Desktop/uks-app/google-apps-script.js) (tersedia di folder root proyek).
4. **Deploy sebagai Web App:**
   - Klik tombol **Deploy** -> **New Deployment**.
   - Select type: **Web App**.
   - Description: "UKS Backup API".
   - Execute as: **Me**.
   - Who has access: **Anyone** (Ini penting agar server bisa mengirim data).
5. **Dapatkan URL:** Setelah di-deploy, salin **Web App URL**.
6. **Update ENV:** Simpan URL tersebut di file [.env.local](file:///c:/Users/Ikhwah/Desktop/uks-app/.env.local) aplikasi Anda sebagai `NEXT_PUBLIC_GOOGLE_SCRIPT_URL`.

### **Struktur Data di Google Sheets:**
Setelah backup dijalankan, sistem akan otomatis membuat atau memperbarui 3 tab berikut:
- **`Log Kunjungan`**: Berisi semua data transaksi pemeriksaan.
- **`Data Siswa`**: Sinkronisasi database master siswa.
- **`Inventaris Obat`**: Update stok dan tanggal kadaluwarsa obat terbaru.

---

## 4. Cara Pengujian Role
- **Admin:** Login dengan email admin (`admin@sekolah.id`).
- **Siswa:** Login dengan email siswa (`siswa@sekolah.id`) untuk melihat fitur Kartu Kesehatan.
- **Tamu:** Klik tombol **"Masuk sebagai Tamu"** di halaman login utama.
