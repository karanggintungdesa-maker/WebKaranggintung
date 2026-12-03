/**
 * @fileOverview Data statis awal untuk inisialisasi database Desa Karanggintung.
 * Data perangkat desa dikelola langsung melalui Firestore (/admin/pemerintahan & /absensi-admin).
 */

export const OFFICIALS: Array<{ name: string; jabatan: string; category: string }> = [];

export const SILTAP_DATA: Array<{ name: string; jabatan: string; nominal: number }> = [];

export const BPD_INSENTIF_DATA: Array<{ name: string; jabatan: string; nominal: number }> = [];
