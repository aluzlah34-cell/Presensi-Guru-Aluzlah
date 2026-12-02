/**
 * Controller Utama Antarmuka SIM-Hadir Pesantren (Login, Pimpinan, Ustadz)
 */
document.addEventListener('DOMContentLoaded', () => {
  const gasInput = document.getElementById('gasUrlInput');
  if (gasInput) gasInput.value = AppState.gasUrl;

  const dateLabel = document.getElementById('todayDateLabel');
  if (dateLabel) {
    dateLabel.textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
    });
  }

  const pTanggal = document.getElementById('pTanggal');
  if (pTanggal) pTanggal.valueAsDate = new Date();

  routeApp();
});

function setRoleHint(role) {
  const btnP = document.getElementById('roleBtnPimpinan');
  const btnU = document.getElementById('roleBtnUstadz');
  const hint = document.getElementById('roleHintText');

  if (role === 'pimpinan') {
    btnP.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-brand-royal text-white text-xs font-semibold transition';
    btnU.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-nav-inactive hover:text-heading-dark text-xs font-semibold transition';
    document.getElementById('usernameInput').value = 'pimpinan.pondok';
    document.getElementById('passwordInput').value = 'admin123';
    hint.textContent = 'Akses Pimpinan: pantau kehadiran harian, verifikasi foto selfie & GPS, serta kelola akun ustadz & kelas.';
  } else {
    btnU.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-brand-royal text-white text-xs font-semibold transition';
    btnP.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-nav-inactive hover:text-heading-dark text-xs font-semibold transition';
    document.getElementById('usernameInput').value = 'ust.ahmadfauzi';
    document.getElementById('passwordInput').value = 'ustadz123';
    hint.textContent = 'Akses Ustadz: isi presensi sesi Pagi/Sore/Malam, rekap jumlah santri hadir, dan unggah selfie kelas.';
  }
}

function togglePasswordVisibility() {
  const input = document.getElementById('passwordInput');
  const icon = document.getElementById('eyeIcon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.textContent = 'visibility_off';
  } else {
    input.type = 'password';
    icon.textContent = 'visibility';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('btnLoginSubmit');
  const alertBox = document.getElementById('loginAlert');
  alertBox.classList.add('hidden');
  btn.disabled = true;
  btn.innerHTML = '<span>Memverifikasi...</span>';

  try {
    const res = await callGasApi('login', {
      username: document.getElementById('usernameInput').value,
      password: document.getElementById('passwordInput').value
    });
    if (!res.success) throw new Error(res.message);

    AppState.token = res.data.token;
    AppState.user = res.data.user;
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.TOKEN, AppState.token);
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.USER, JSON.stringify(AppState.user));
    routeApp();
  } catch (err) {
    alertBox.textContent = err.message;
    alertBox.className = 'mt-4 p-3 rounded-xl text-xs font-medium bg-pastel-rose-bg text-pastel-rose-fg';
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Masuk</span><span class="material-symbols-outlined text-[18px]">arrow_forward</span>';
  }
}

function routeApp() {
  const vLogin = document.getElementById('viewLogin');
  const vPimpinan = document.getElementById('viewPimpinan');
  const vUstadz = document.getElementById('viewUstadz');

  if (!AppState.token || !AppState.user) {
    vLogin.classList.remove('hidden');
    vPimpinan.classList.add('hidden');
    vUstadz.classList.add('hidden');
    return;
  }

  vLogin.classList.add('hidden');
  if (AppState.user.role === 'pimpinan') {
    vPimpinan.classList.remove('hidden');
    vUstadz.classList.add('hidden');
    document.getElementById('pimpinanNameLabel').textContent = AppState.user.nama + '!';
    if (AppState.dashboardData) renderDashboard(AppState.dashboardData);
    loadDashboardData();
  } else {
    vUstadz.classList.remove('hidden');
    vPimpinan.classList.add('hidden');
    document.getElementById('ustadzSubHeader').textContent = AppState.user.nama;
    initGpsLocation();
    if (AppState.ustadzData) renderUstadzPortal(AppState.ustadzData);
    loadUstadzData();
  }
}

function logout() {
  localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.TOKEN);
  localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.USER);
  AppState.token = '';
  AppState.user = null;
  routeApp();
}

// ==================== DASHBOARD PIMPINAN ====================
async function loadDashboardData() {
  const indicator = document.getElementById('syncIndicator');
  if (indicator) indicator.textContent = 'Menyinkronkan...';
  try {
    const res = await callGasApi('getDashboardData');
    if (res.success) {
      AppState.dashboardData = res.data;
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.DASH_CACHE, JSON.stringify(res.data));
      renderDashboard(res.data);
      if (indicator) indicator.textContent = 'Real-Time Aktif';
    }
  } catch (err) {
    if (indicator) indicator.textContent = 'Mode Offline';
  }
}

function renderDashboard(data) {
  document.getElementById('kpiTotalSesi').textContent = data.kpi.totalSesi;
  document.getElementById('kpiUstadzHadir').textContent = `${data.kpi.ustadzHadir}/${data.kpi.totalUstadzAktif}`;
  document.getElementById('kpiSantriPct').textContent = `${data.kpi.santriHadirPct}%`;
  document.getElementById('kpiSantriDetail').textContent = `${data.kpi.santriHadirCount} / ${data.kpi.totalSantriCount} Santri`;
  document.getElementById('kpiTidakHadir').textContent = data.kpi.santriTidakHadir;

  renderAttendanceTable();

  document.getElementById('noticeList').innerHTML = (data.pengumumanList || []).map(n => `
    <div class="p-3 rounded-xl bg-canvas-bg border border-card-border">
      <p class="font-semibold text-xs text-heading-dark">${escapeHtml(n.judul)}</p>
      <p class="text-xs text-nav-inactive mt-1">${escapeHtml(n.isi)}</p>
      <span class="text-[10px] text-muted-text mt-1 block">${escapeHtml(n.tanggal_terbit)}</span>
    </div>
  `).join('');

  document.getElementById('ustadzListContainer').innerHTML = (data.ustadzList || []).map(u => `
    <div class="py-3 flex items-center justify-between">
      <div>
        <p class="font-semibold text-heading-dark">${escapeHtml(u.nama_lengkap)}</p>
        <p class="text-xs text-muted-text">${escapeHtml(u.gelar_jabatan)} • Username: ${escapeHtml(u.username)} • WA: ${escapeHtml(u.no_wa || '-')}</p>
      </div>
      <button onclick="hapusUstadz('${u.id_user}')" class="px-2.5 py-1 rounded-lg bg-pastel-rose-bg text-pastel-rose-fg text-xs font-semibold">Nonaktifkan</button>
    </div>
  `).join('');

  document.getElementById('kelasListContainer').innerHTML = (data.kelasList || []).map(k => `
    <div class="py-3 flex items-center justify-between">
      <div>
        <p class="font-semibold text-heading-dark">${escapeHtml(k.nama_kelas)} (Tingkat ${escapeHtml(k.tingkat)})</p>
        <p class="text-xs text-muted-text">${k.jumlah_santri} Santri Terdaftar</p>
      </div>
      <button onclick="hapusKelas('${k.id_kelas}')" class="px-2.5 py-1 rounded-lg bg-pastel-rose-bg text-pastel-rose-fg text-xs font-semibold">Hapus</button>
    </div>
  `).join('');

  document.getElementById('crmLogContainer').innerHTML = (data.crmLogs || []).length ? data.crmLogs.map(c => `
    <div class="p-3 rounded-xl bg-canvas-bg border border-card-border flex items-start justify-between gap-3">
      <div>
        <p class="font-semibold text-heading-dark">${escapeHtml(c.tipe_notifikasi)} → ${escapeHtml(c.nama_penerima)} (${escapeHtml(c.nomor_tujuan)})</p>
        <p class="text-muted-text mt-1">${escapeHtml(c.pesan)}</p>
      </div>
      <span class="shrink-0 px-2 py-0.5 rounded-full bg-pastel-blue-bg text-brand-royal font-semibold text-[11px]">${escapeHtml(c.status_kirim)}</span>
    </div>
  `).join('') : '<p class="text-muted-text">Belum ada log notifikasi WhatsApp.</p>';
}

function renderAttendanceTable() {
  if (!AppState.dashboardData) return;
  const filter = document.getElementById('filterSesi').value;
  const rows = (AppState.dashboardData.logsToday || []).filter(r => filter === 'Semua' || r.sesi === filter);

  document.getElementById('attendanceTableBody').innerHTML = rows.length ? rows.map((r, idx) => `
    <tr class="hover:bg-canvas-bg/60 transition">
      <td class="py-3 font-semibold text-xs">${escapeHtml(r.nama_ustadz)}</td>
      <td class="py-3 text-xs">${escapeHtml(r.nama_kelas)}</td>
      <td class="py-3"><span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-pastel-blue-bg text-brand-royal">${escapeHtml(r.sesi)}</span></td>
      <td class="py-3 text-xs font-semibold">${r.santri_hadir}/${r.total_santri}</td>
      <td class="py-3 text-xs text-muted-text">${String(r.waktu_submit).slice(11, 16)} WIB</td>
      <td class="py-3 text-right">
        <button onclick="openPhotoModalByIndex(${idx})" class="px-2.5 py-1 rounded-lg bg-canvas-bg hover:bg-pastel-blue-bg text-brand-royal text-xs font-semibold transition">Lihat Foto</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="6" class="py-6 text-center text-xs text-muted-text">Belum ada data kehadiran pada sesi ini.</td></tr>';
}

function openPhotoModalByIndex(idx) {
  const filter = document.getElementById('filterSesi').value;
  const rows = (AppState.dashboardData.logsToday || []).filter(r => filter === 'Semua' || r.sesi === filter);
  const r = rows[idx];
  if (!r) return;

  document.getElementById('modalTitle').textContent = `${r.nama_ustadz} • ${r.nama_kelas} (${r.sesi})`;
  document.getElementById('modalPhotoImg').src = r.foto_url || 'https://placehold.co/600x400?text=Tanpa+Foto';
  document.getElementById('modalKitab').textContent = r.kitab_materi || '-';
  document.getElementById('modalKet').textContent = r.keterangan_santri || '-';
  document.getElementById('modalGps').textContent = `${r.status_gps} (${r.latitude}, ${r.longitude} • ${r.jarak_meter}m)`;
  document.getElementById('photoModal').classList.remove('hidden');
}

function switchPimpinanTab(tab) {
  ['Dashboard', 'Ustadz', 'Kelas', 'Crm'].forEach(t => {
    const el = document.getElementById('tab' + t);
    if (el) el.classList.toggle('hidden', t.toLowerCase() !== tab);
  });

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.className = active
      ? 'nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-brand-royal text-white text-sm font-semibold transition'
      : 'nav-btn w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-nav-inactive hover:bg-canvas-bg text-sm font-semibold transition';
  });
}

async function submitPengumuman(e) {
  e.preventDefault();
  document.getElementById('modalPengumuman').classList.add('hidden');
  await callGasApi('createPengumuman', {
    judul: document.getElementById('pngJudul').value,
    isi: document.getElementById('pngIsi').value,
    broadcast_wa: document.getElementById('pngBroadcast').checked
  });
  e.target.reset();
  loadDashboardData();
}

async function submitTambahUstadz(e) {
  e.preventDefault();
  await callGasApi('manageUstadz', {
    subAction: 'add',
    nama_lengkap: document.getElementById('uNama').value,
    username: document.getElementById('uUser').value,
    gelar_jabatan: document.getElementById('uJabatan').value,
    no_wa: document.getElementById('uWa').value
  });
  e.target.reset();
  loadDashboardData();
}

async function hapusUstadz(id_user) {
  if (!confirm('Nonaktifkan akun ustadz ini?')) return;
  await callGasApi('manageUstadz', { subAction: 'delete', id_user });
  loadDashboardData();
}

async function submitTambahKelas(e) {
  e.preventDefault();
  await callGasApi('manageKelas', {
    subAction: 'add',
    nama_kelas: document.getElementById('kNama').value,
    tingkat: document.getElementById('kTingkat').value,
    jumlah_santri: document.getElementById('kSantri').value
  });
  e.target.reset();
  loadDashboardData();
}

async function hapusKelas(id_kelas) {
  if (!confirm('Hapus/nonaktifkan kelas ini?')) return;
  await callGasApi('manageKelas', { subAction: 'delete', id_kelas });
  loadDashboardData();
}

async function exportLaporanPdf() {
  const bulan = new Date().toISOString().slice(0, 7);
  const res = await callGasApi('exportPdfReport', {
    bulan,
    sesi: document.getElementById('filterSesi').value
  });
  if (res.success && res.data.pdfUrl) {
    window.open(res.data.pdfUrl, '_blank');
  }
}

async function triggerReminderWA() {
  const res = await callGasApi('sendReminderWA');
  alert(res.message);
}

// ==================== PORTAL PRESENSI USTADZ ====================
async function loadUstadzData() {
  try {
    const res = await callGasApi('getUstadzPortalData');
    if (res.success) {
      AppState.ustadzData = res.data;
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.UST_CACHE, JSON.stringify(res.data));
      renderUstadzPortal(res.data);
    }
  } catch (e) {}
}

function renderUstadzPortal(data) {
  const sel = document.getElementById('pKelas');
  sel.innerHTML = (data.kelasList || []).map(k =>
    `<option value="${k.id_kelas}" data-santri="${k.jumlah_santri}">${escapeHtml(k.nama_kelas)} — Tingkat ${escapeHtml(k.tingkat)} (${k.jumlah_santri} Santri)</option>`
  ).join('');
  updateTotalSantriInput();

  document.getElementById('ustadzHistoryList').innerHTML = (data.myHistory || []).length ? data.myHistory.map(h => `
    <div class="p-3 rounded-xl bg-canvas-bg border border-card-border flex justify-between items-center">
      <div>
        <p class="font-semibold text-heading-dark">${escapeHtml(h.nama_kelas)} • <span class="text-brand-royal">${escapeHtml(h.sesi)}</span></p>
        <p class="text-muted-text">${escapeHtml(h.kitab_materi || '-')} • ${h.santri_hadir}/${h.total_santri} Santri</p>
      </div>
      <span class="text-[11px] font-medium text-muted-text">${escapeHtml(h.tanggal_ngaji)}</span>
    </div>
  `).join('') : '<p class="text-muted-text">Belum ada riwayat mengajar tercatat.</p>';
}

function updateTotalSantriInput() {
  const sel = document.getElementById('pKelas');
  const opt = sel.options[sel.selectedIndex];
  const total = opt ? Number(opt.dataset.santri || 30) : 30;
  document.getElementById('pTotalSantri').value = total;
  document.getElementById('pSantriHadir').value = total;
  calcTidakHadir();
}

function calcTidakHadir() {
  const tot = Number(document.getElementById('pTotalSantri').value || 0);
  const hadir = Number(document.getElementById('pSantriHadir').value || 0);
  document.getElementById('pTidakHadir').value = Math.max(0, tot - hadir);
}

function initGpsLocation() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(pos => {
    AppState.gps = {
      lat: Number(pos.coords.latitude.toFixed(6)),
      lng: Number(pos.coords.longitude.toFixed(6))
    };
    document.getElementById('gpsStatusBadge').innerHTML =
      `<span class="material-symbols-outlined text-[14px]">location_on</span> GPS Aktif (${AppState.gps.lat}, ${AppState.gps.lng})`;
  }, () => {
    document.getElementById('gpsStatusBadge').textContent = 'GPS Mode Default Pondok';
  });
}

function compressSelfieImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 720;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      AppState.selfieBase64 = canvas.toDataURL('image/jpeg', 0.72);
      const prev = document.getElementById('selfiePreview');
      prev.src = AppState.selfieBase64;
      prev.classList.remove('hidden');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

async function submitPresensiUstadz(e) {
  e.preventDefault();
  const btn = document.getElementById('btnSubmitPresensi');
  btn.disabled = true;
  btn.textContent = 'Mengirim Presensi...';

  try {
    const res = await callGasApi('submitPresensi', {
      tanggal_ngaji: document.getElementById('pTanggal').value,
      sesi: document.getElementById('pSesi').value,
      id_kelas: document.getElementById('pKelas').value,
      santri_hadir: document.getElementById('pSantriHadir').value,
      kitab_materi: document.getElementById('pKitab').value,
      keterangan_santri: document.getElementById('pKet').value,
      latitude: AppState.gps.lat,
      longitude: AppState.gps.lng,
      foto_base64: AppState.selfieBase64
    });
    alert(res.message);
    if (res.success) {
      AppState.selfieBase64 = '';
      document.getElementById('selfiePreview').classList.add('hidden');
      document.getElementById('pCameraInput').value = '';
      loadUstadzData();
    }
  } catch (err) {
    alert(err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="material-symbols-outlined text-[18px]">send</span> Kirim Absensi';
  }
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}
