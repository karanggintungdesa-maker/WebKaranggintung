/**
 * @fileOverview Utilitas komunikasi Google Apps Script terpusat untuk Sisi Client.
 * Selalu membaca URL Web App Apps Script yang diatur di `/manajemen/settings`
 * (Firestore `settings/village.appsScriptUrl`) dengan fallback ke `driveSettings/default`
 * dan `GOOGLE_CONFIG.appsScriptUrl`.
 */

import { GOOGLE_CONFIG } from '@/lib/google-config';
import { initializeFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

const APPS_SCRIPT_CACHE_KEY = 'karanggintung_apps_script_url_v1';
let inMemoryAppsScriptUrl: string | null = null;

export function setCachedAppsScriptUrl(url: string) {
  const clean = (url || '').trim();
  inMemoryAppsScriptUrl = clean;
  if (typeof window !== 'undefined') {
    try {
      if (clean) {
        localStorage.setItem(APPS_SCRIPT_CACHE_KEY, clean);
      } else {
        localStorage.removeItem(APPS_SCRIPT_CACHE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }
}

export async function resolveAppsScriptUrl(explicitUrl?: string): Promise<string> {
  if (explicitUrl && explicitUrl.trim()) return explicitUrl.trim();

  if (inMemoryAppsScriptUrl) return inMemoryAppsScriptUrl;

  if (typeof window !== 'undefined') {
    try {
      const cached = localStorage.getItem(APPS_SCRIPT_CACHE_KEY);
      if (cached && cached.trim()) {
        inMemoryAppsScriptUrl = cached.trim();
        return inMemoryAppsScriptUrl;
      }
    } catch {
      // ignore storage errors
    }
  }

  // Ambil langsung dari Firestore `settings/village`, lalu fallback `driveSettings/default`
  try {
    const { firestore } = initializeFirebase();
    if (firestore) {
      const villageSnap = await getDoc(doc(firestore, 'settings', 'village'));
      if (villageSnap.exists()) {
        const url = String(villageSnap.data()?.appsScriptUrl || '').trim();
        if (url) {
          setCachedAppsScriptUrl(url);
          return url;
        }
      }
      const driveSnap = await getDoc(doc(firestore, 'driveSettings', 'default'));
      if (driveSnap.exists()) {
        const url = String(driveSnap.data()?.appsScriptUrl || '').trim();
        if (url) {
          setCachedAppsScriptUrl(url);
          return url;
        }
      }
    }
  } catch (err) {
    console.warn('[resolveAppsScriptUrl] Gagal membaca konfigurasi dari Firestore:', err);
  }

  return (GOOGLE_CONFIG.appsScriptUrl || '').trim();
}

/**
 * Memanggil Google Apps Script menggunakan metode "Simple Request" (text/plain)
 * untuk menghindari Preflight CORS.
 */
export async function callAppsScript(payload: any, explicitUrl?: string) {
  try {
    const scriptUrl = await resolveAppsScriptUrl(explicitUrl || payload?.appsScriptUrl);
    if (!scriptUrl) {
      return {
        success: false,
        error:
          'URL Google Apps Script belum diatur. Silakan isi URL Web App Apps Script di menu Manajemen → Pengaturan Desa (/manajemen/settings).',
      };
    }

    const { appsScriptUrl: _ignored, ...cleanPayload } = payload || {};

    const response = await fetch(scriptUrl, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(cleanPayload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error: any) {
    console.error('Apps Script Communication Error:', error);

    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      return {
        success: false,
        error:
          "Koneksi ke Google diblokir oleh Browser (CORS) atau URL tidak valid. Pastikan Apps Script di-deploy dengan akses 'Anyone' (Siapa Saja) dan fungsi forceGrantAllPermissions sudah dijalankan.",
      };
    }

    return { success: false, error: error.message || 'Gagal menghubungi server Google.' };
  }
}
