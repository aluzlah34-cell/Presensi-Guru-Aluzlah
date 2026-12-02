/**
 * Konfigurasi Endpoint Backend Google Apps Script (GAS)
 * Ganti nilai DEFAULT_GAS_URL dengan URL Web App GAS Anda setelah Deploy.
 */
const APP_CONFIG = {
  APP_NAME: 'SIM-Hadir Pesantren',
  DEFAULT_GAS_URL: 'https://script.google.com/macros/s/GANTI_DENGAN_DEPLOYMENT_ID_ANDA/exec',
  STORAGE_KEYS: {
    GAS_URL: 'SIMHADIR_GAS_URL',
    TOKEN: 'SIMHADIR_TOKEN',
    USER: 'SIMHADIR_USER',
    DASH_CACHE: 'SIMHADIR_DASH_CACHE',
    UST_CACHE: 'SIMHADIR_UST_CACHE'
  },
  DEFAULT_GPS: {
    lat: -7.5561,
    lng: 110.8283
  }
};
