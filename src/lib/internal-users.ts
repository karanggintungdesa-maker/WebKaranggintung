/**
 * @fileOverview Daftar pemetaan akun internal untuk Portal Absensi.
 * Hanya menyertakan metadata admin sistem utama. Kredensial password dikelola langsung via Firebase Authentication.
 */

export const INTERNAL_USERS = [
  {
    username: "adminkaranggintung",
    email: "admin@karanggintung.id",
    role: "admin_absensi",
    nama: "ADMINISTRATOR ABSENSI"
  }
];
