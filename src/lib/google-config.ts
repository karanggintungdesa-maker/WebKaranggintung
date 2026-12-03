/**
 * @fileOverview Konfigurasi terpusat untuk integrasi layanan Google Desa Karanggintung.
 * URL Apps Script & Folder ID utama juga dapat dikonfigurasi dinamis melalui
 * menu Admin -> Pengaturan -> Konfigurasi Google Drive (koleksi Firestore `driveSettings`)
 * atau melalui environment variables NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL & NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_ID.
 */

interface GoogleConfig {
  /**
   * URL hasil deploy Google Apps Script (docs/master-google-apps-script.gs) yang berfungsi sebagai backend.
   */
  appsScriptUrl: string;

  /**
   * ID Kalender Google yang akan digunakan untuk manajemen agenda.
   * Menggunakan 'primary' adalah opsi paling aman untuk merujuk ke kalender utama.
   */
  calendarId: string;

  /**
   * ID folder "parent" di Google Drive tempat laporan-laporan baru akan disimpan.
   */
  parentFolderId: string;
}

export const GOOGLE_CONFIG: GoogleConfig = {
  appsScriptUrl: process.env.NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL || "",
  calendarId: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID || "primary",
  parentFolderId: process.env.NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_ID || "",
};
