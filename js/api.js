/**
 * Layanan Komunikasi API & Manajemen State Lokal (Optimistic UI Cache)
 */
const AppState = {
  gasUrl: localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GAS_URL) || APP_CONFIG.DEFAULT_GAS_URL,
  token: localStorage.getItem(APP_CONFIG.STORAGE_KEYS.TOKEN) || '',
  user: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.USER) || 'null'),
  dashboardData: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.DASH_CACHE) || 'null'),
  ustadzData: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.UST_CACHE) || 'null'),
  gps: { ...APP_CONFIG.DEFAULT_GPS },
  selfieBase64: ''
};

async function callGasApi(action, payload = {}) {
  const inputUrlEl = document.getElementById('gasUrlInput');
  const url = (inputUrlEl && inputUrlEl.value.trim()) ? inputUrlEl.value.trim() : AppState.gasUrl;
  AppState.gasUrl = url;
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GAS_URL, url);

  if (!url || url.includes('GANTI_DENGAN_DEPLOYMENT_ID_ANDA')) {
    throw new Error('URL Web App GAS belum dikonfigurasi. Klik "Konfigurasi URL Web App GAS" di bawah dan tempel URL /exec Anda.');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: action,
      token: AppState.token,
      ...payload
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP Error ${response.status}: Gagal terhubung ke server GAS.`);
  }

  const result = await response.json();
  if (result.code === 401 && action !== 'login') {
    logout();
    throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
  }
  return result;
}
