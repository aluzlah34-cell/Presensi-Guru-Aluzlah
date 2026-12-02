# SIM-Hadir Pesantren — Frontend (GitHub Pages)

Folder ini berisi seluruh aset antarmuka (Frontend SPA) untuk sistem **SIM-Hadir Pesantren** yang siap di-deploy ke **GitHub Pages**.

## Struktur Folder
```text
frontend_sim_hadir/
├── index.html        # Halaman utama (Login, Dashboard Pimpinan, Portal Presensi Ustadz)
├── css/
│   └── style.css     # Design tokens, tipografi & animasi UI
├── js/
│   ├── config.js     # Konfigurasi URL Web App Google Apps Script
│   ├── api.js        # Layanan fetch API & cache LocalStorage
│   └── app.js        # Logika tampilan, kompresi selfie, GPS, & manajemen data
└── README.md         # Panduan deployment GitHub Pages
```

## Cara Deploy ke GitHub Pages
1. Buka `js/config.js` dan ubah `DEFAULT_GAS_URL` dengan URL Web App Google Apps Script (`/exec`) Anda.
2. Upload seluruh isi folder `frontend_sim_hadir/` ke repositori GitHub Anda (pastikan `index.html` berada di root repositori).
3. Masuk ke menu **Settings → Pages** pada repositori GitHub, pilih **Branch: `main`** dan folder **`/ (root)`**, lalu klik **Save**.
