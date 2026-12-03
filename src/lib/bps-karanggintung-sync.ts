import type { Firestore } from 'firebase/firestore';

export async function syncAllBpsKaranggintung2025ToFirestore(
  _firestore: Firestore,
  _options?: any
): Promise<{
  success: boolean;
  message: string;
  updatedDocs?: string[];
  jalanKabupatenSynced: number;
  jalanDesaSynced: number;
}> {
  return {
    success: false,
    message:
      'Sinkronisasi data BPS otomatis belum dikonfigurasi untuk Desa Karanggintung. Silakan kelola data langsung melalui editor CMS ini.',
    updatedDocs: [],
    jalanKabupatenSynced: 0,
    jalanDesaSynced: 0,
  };
}

export async function syncSolidRoadsToFirestore(
  _firestore: Firestore,
  _options?: any
): Promise<{
  success: boolean;
  message: string;
  jalanKabupatenSynced: number;
  jalanDesaSynced: number;
}> {
  return {
    success: false,
    message: 'Data jalan Desa Karanggintung dikelola langsung melalui editor Profil Desa.',
    jalanKabupatenSynced: 0,
    jalanDesaSynced: 0,
  };
}
