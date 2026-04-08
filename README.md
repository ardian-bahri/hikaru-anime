# 🌟 Hikaru Watch — Anime & Donghua Streaming Website

Platform streaming **Anime** dan **Donghua** subtitle Indonesia yang modern dan minimalis. Dibangun menggunakan teknologi HTML, CSS, JavaScript (Frontend SPA) dan Node.js + Express (Backend API Proxy).

![Hikaru Watch](https://img.shields.io/badge/Hikaru_Watch-v1.1-6c5ce7?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)

## ✨ Fitur Utama

### 🏠 Homepage & Navigasi
- **Content Switcher**: Beralih (toggle) dengan cepat antara mode katalog Anime (🎌) dan Donghua (🐉) lengkap dengan transisi warna tema dinamis.
- **Hero Carousel**: Menampilkan deretan tayangan ongoing paling baru secara estetis.
- **Paginasi & "See All"**: Mode penelusuran lebih mendalam per list (Recent, Ongoing, Completed, Popular, Movies, dan Genres) menggunakan navigasi halaman.
- **Pencarian Cerdas**: Form pencarian interaktif lengkap dengan tombol reset (clear `×`) responsif dan list saran pencarian.
- **Desain List Dinamis**: Thumbnail poster beresolusi tinggi beserta status lengkap (skor rating minimum, label, hover effect).

### 📺 Detail Tayangan & Video Player
- **Sistem Banner**: Blur hero-banner aesthetic dari sampul anime.
- **Informasi Lengkap**: Ketersediaan genre, jadwal pengerjaan studio, rating sumber original, dan sinopsis lengkap.
- **Player Modular**: Menonton gratis dengan pengaturan resolusi (360p, 480p, 720p) dan pemilihan Multi-server.
- **Navigasi Episode Berkelanjutan**: Fitur next & prev episode yang disematkan langsung di UI dan scroll list episode.

### 🌟 Sistem Interaksi Sosial (Backend)
- **Sistem Rating (1-5 ⭐)**: Memberikan skor pribadi per tayangan dengan interface klik (*anti-highlight select* saat di-klik).
- **Sistem Komentar Real-time**: Memungkinkan obrolan dan ulasan dari penonton secara langsung disematkan berserta identitas avatar *randomly generated*. 

### 🔧 Fitur Tambahan & UX
- 🌙 **Tema Premium UI**: Menggunakan glassmorphism, gradient shadow box, micro-animations, serta dark mode sebagai standar utamanya.
- 🔖 **Manajemen Bookmark**: Menyimpan riwayat daftar tayangan tontonan ke memori lokal.
- 📅 **Jadwal Update Mingguan**: Menilik jadwal hari penayangan. Membedakan UI antara jadwal Donghua dan jadwal Anime secara harfiah.
- 💀 **Skeleton UI Loaders**: Memastikan UX memuat konten terasa mulus ketika proses menanti respons *fetching API*.
- 📱 **100% Responsif Mobile & Desktop**: Optimisasi navigasi panel bawah tersendiri untuk smartphone.

## 📁 Struktur Repositori

```text
hikaru-anime/
├── frontend/
│   ├── index.html          # Tampilan dasar Single-page app (SPA)
│   ├── style.css           # Ekosistem desain & modul styling
│   ├── script.js           # Sistem perutean SPA, handling state & integrasi API
│   └── logo.png            # Logo kustom platform Hikaru Watch
├── backend/
│   ├── server.js           # Layanan host Express, API Middleware Proxy 
│   └── db.json             # Sistem penyimpanan (database otomatis tersimpan) untuk Komentar/Rating
├── package.json            # Daftar command dependencies Node CLI
└── README.md               # Dokumentasi
```

## 🚀 Instalasi & Cara Jalankan Lokal

### Prasyarat
- **Node.js** terinstal dalam sistem komputer Anda (Rekomendasi v18+).

### Langkah Menjalankan Server

1. Buka folder repo root di terminal.
2. Unduh paket dependencies yang diperlukan:
   ```bash
   npm install
   ```
3. Mulai node server:
   ```bash
   npm start
   ```
   *(Bisa juga menggunakan `npm run dev` untuk environment standar).*
4. Eksekusi server akan memberikan feedback port HTTP. Klik URL localhost tersebut pada browser:
   ```text
   http://localhost:3000
   ```

## 🔌 Dokumentasi REST API Server

Website ini memanfaatkan jalur proxy lokal dalam menghindari konflik CORS browser klien dengan mengambil data murni dari source REST framework `samehadaku.how` lewat `SankaVollerei REST`. 

### Spesifikasi Rute Frontend-ke-Backend Intermediary:
| Metode | Endpoint URL Lokal | Deskripsi Return JSON |
|:------:|:-------------------|:----------------------|
| `GET`  | `/api/home`        | Data tayangan homepage (Ongoing, Completed list) |
| `GET`  | `/api/recent`      | Navigasi *query* pagination hal terbaru |
| `GET`  | `/api/search`      | Mesin eksekusi telusur keyword query (+ pagination) |
| `GET`  | `/api/anime/:id`   | Profil detail tayangan menurut ID tertentu |
| `GET`  | `/api/episode/:id` | Frame iframe source player dan info list resolusi streaming |
| `GET`  | `/api/server/:id`  | Memecah URL raw streaming embed layer terakhir |
| `GET`  | `/api/genres/:id`  | Menyaring deretan tayangan berdasarkan id genrenya |
| `POST` / `GET` | `/api/ratings/:id` | Membaca / merekam rating keseluruhan untuk satu tayangan |
| `POST` / `GET` | `/api/comments/:id`| Membaca / mencatat percakapan komentar di sebuah tayangan |

## 💾 Persistensi Penyimpanan

- Komentar & Rating terekam dengan pola flat-JSON file langsung di direktori sistem lokal `backend/db.json` sehingga data tidak hilang walau server direstart.
- Data *Bookmark Anime/Donghua Disimpan* akan menggunakan arsitektur `window.localStorage` pada memori browser.

## 🛠️ Stack Teknologi Bawaan

| Kategori | Platform |
|----------|----------|
| **Frontend** | HTML5, Vanilla JavaScript (ES6+ App), CSS3 Variables |
| **Backend** | Node Runtime, Express.js |
| **Data Provider** | REST API Samehadaku Sanka Vollerei Endpoint |
| **Font Integrasi** | Google Web Fonts (Sora, Outfit, Inter) |

## 📝 Perihal Lisensi / Legalitas

Platform demonstrasi teknis **Hikaru Watch** dibuat secara eksklusif untuk kepentingan eksplorasi murni (Edukasi), mendemonstrasikan sistem pemrograman SPA web minimalis, CSS terstruktur, serta pola integrasi Fullstack API tanpa dependensi library besar. Seluruh konten penyiaran, media seni, hak paten streaming dan material tayang berasal dari pihak server ketiga, seluruh hak kekayaan intelektual (HAKI) dipegang penuh oleh kreator bersangkutan.

---

<p align="center">
  Diformulasi dan didesain dengan ✨ oleh <strong>Hikaru Watch</strong>
</p>
