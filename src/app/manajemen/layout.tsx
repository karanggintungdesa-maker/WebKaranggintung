'use client';
import { PageTransition } from '@/components/motion/MotionPrimitives';

import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { ManajemenSidebar } from '@/components/layout/ManajemenSidebar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Toaster } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';
import { Settings, Loader2, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase, useFirestore } from '@/firebase';
import { useVillageIdentity } from '@/lib/village-identity';
import { doc, getDoc } from 'firebase/firestore';

function ManagementGuard({ children }: { children: React.ReactNode }) {
  const { auth, user, isUserLoading } = useFirebase();
  const db = useFirestore();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  useVillageIdentity();

  useEffect(() => {
    if (!isUserLoading) {
      const activeUser = user || auth?.currentUser;

      if (!activeUser) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('isAdmin');
          localStorage.removeItem('adminEmail');
          localStorage.removeItem('lastWorkspace');
        }
        setAuthorized(false);
        router.replace('/login');
        return;
      }

      const checkManagementAccess = async () => {
        const email = activeUser.email?.toLowerCase() || '';

        // 1. ISOLASI: Blokir akun Admin Absensi & Perangkat Absensi dari Manajemen Desa
        if (email.endsWith('@KARANGGINTUNG.id') || email === 'adminKARANGGINTUNG@KARANGGINTUNG.id') {
          if (db) {
            try {
              const personelSnap = await getDoc(doc(db, 'personel', activeUser.uid));
              if (personelSnap.exists()) {
                const pData = personelSnap.data();
                if (pData.role === 'perangkat') {
                  setAuthorized(false);
                  router.replace('/absensi/dashboard');
                  return;
                }
                if (pData.role === 'admin_absensi' || pData.username === 'adminKARANGGINTUNG') {
                  setAuthorized(false);
                  router.replace('/absensi-admin/dashboard');
                  return;
                }
              }
            } catch (err) {
              console.error('Error verifying personel in management:', err);
            }
          }

          if (email.startsWith('adminKARANGGINTUNG') || email === 'admin@KARANGGINTUNG.id') {
            setAuthorized(false);
            router.replace('/absensi-admin/dashboard');
            return;
          }

          setAuthorized(false);
          router.replace('/absensi/dashboard');
          return;
        }

        // 2. Izinkan akun Admin Web / Manajemen Desa resmi & akun autentifikator non-warga
        const isOfficialStaff =
          email === 'desaKARANGGINTUNG@gmail.com' ||
          email === 'karanggintungdesa@gmail.com';

        if (isOfficialStaff) {
          setAuthorized(true);
          return;
        }

        if (db) {
          try {
            const citizenSnap = await getDoc(doc(db, 'citizens', activeUser.uid));
            if (citizenSnap.exists()) {
              const userSnap = await getDoc(doc(db, 'users', activeUser.uid));
              const role = userSnap.exists() ? userSnap.data()?.role : null;
              if (!['admin', 'superadmin', 'admin_desa'].includes(role)) {
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('isAdmin');
                  localStorage.removeItem('adminEmail');
                  localStorage.removeItem('lastWorkspace');
                }
                setAuthorized(false);
                router.replace('/login');
                return;
              }
            }
          } catch (err) {
            console.error('Error verifying management access:', err);
          }
        }

        setAuthorized(true);
      };

      checkManagementAccess();
    }
  }, [user, auth, isUserLoading, router, db]);

  if (isUserLoading || !authorized) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F7F9F8] dark:bg-[#070D14] font-sans">
        <div className="flex flex-col items-center bg-white dark:bg-[#0D1722] p-8 rounded-2xl border border-[#05231F]/10 dark:border-white/10 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-cyan-950/60 flex items-center justify-center mb-4">
            <Loader2 className="h-6 w-6 animate-spin text-[#047857] dark:text-emerald-300" />
          </div>
          <p className="text-xs font-bold text-[#05231F] dark:text-slate-200 uppercase tracking-wider">
            Memverifikasi Akses Manajemen Desa...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function ManajemenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F7F9F8] dark:bg-[#070D14]">
        <div className="flex flex-col items-center bg-white dark:bg-[#0D1722] p-8 rounded-2xl border border-[#05231F]/10 dark:border-white/10 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-[#047857] dark:text-emerald-300" />
        </div>
      </div>
    );
  }

  return (
    <ManagementGuard>
      <SidebarProvider>
        <div className="flex min-h-screen w-full overflow-hidden bg-[#F7F9F8] dark:bg-[#070D14] font-sans transition-colors duration-300">
          <ManajemenSidebar />
          <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F7F9F8] dark:bg-[#070D14] transition-colors duration-300">
            {/* Header Mobile */}
            <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-emerald-400/15 bg-[#05231F] px-4 md:hidden text-white shadow-xs">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="h-9 w-9 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white shadow-md active:scale-95 transition-all" />
                <span className="font-hero font-extrabold text-sm text-white uppercase tracking-wider">Manajemen Desa</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Link href="/admin/surat">
                  <Button variant="outline" size="sm" className="h-8 px-2.5 text-[10px] font-condensed font-extrabold uppercase text-slate-200 bg-white/5 border-emerald-400/20 hover:bg-white/10 hover:text-white gap-1 rounded-full">
                    <ArrowRightLeft className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="hidden min-[380px]:inline">Web Admin</span>
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" asChild className="rounded-full h-8 w-8 text-slate-300 hover:text-white hover:bg-white/10">
                  <Link href="/manajemen/settings">
                    <Settings className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 w-full max-w-screen-2xl mx-auto p-0 overflow-y-auto bg-[#F7F9F8] neu-canvas transition-colors duration-300">
              <div className="pb-24 md:pb-8">
                <PageTransition>{children}</PageTransition>
              </div>
            </main>
          </SidebarInset>
        </div>
        <BottomNav />
        <Toaster />
      </SidebarProvider>
    </ManagementGuard>
  );
}
