'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { useToast } from '@/hooks/use-toast';
import {
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Globe,
  Landmark,
  CheckCircle2,
  Clock,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  LogOut,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { cn } from '@/lib/utils';

type WorkspaceType = 'website' | 'manajemen';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore, user, isUserLoading } = useFirebase();

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspace, setWorkspace] = useState<WorkspaceType>('website');
  const [isAlreadyLoggedIn, setIsAlreadyLoggedIn] = useState(false);
  const [loggedInEmail, setLoggedInEmail] = useState('');

  useEffect(() => {
    if (isUserLoading || typeof window === 'undefined') return;

    const activeUser = user || auth?.currentUser;
    const activeEmail = activeUser?.email?.toLowerCase() || '';

    if (!activeUser || !activeEmail || activeEmail.endsWith('@karanggintung.id')) {
      setIsAlreadyLoggedIn(false);
      setLoggedInEmail('');
      return;
    }

    const verifyExistingSession = async () => {
      if (firestore) {
        try {
          const citizenSnap = await getDoc(doc(firestore, 'citizens', activeUser.uid));
          if (citizenSnap.exists()) {
            const userSnap = await getDoc(doc(firestore, 'users', activeUser.uid));
            const role = userSnap.exists() ? userSnap.data()?.role : null;
            if (!['admin', 'superadmin', 'admin_desa'].includes(role)) {
              setIsAlreadyLoggedIn(false);
              setLoggedInEmail('');
              return;
            }
          }
        } catch (err) {
          console.error('Error verifying existing session:', err);
        }
      }

      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('adminEmail', activeEmail);
      setIsAlreadyLoggedIn(true);
      setLoggedInEmail(activeEmail);
    };

    verifyExistingSession();
  }, [user, auth, isUserLoading, firestore]);

  const heroRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'heroImage', 'default');
  }, [firestore]);

  const { data: heroData } = useDoc<{ imageUrl: string }>(heroRef);
  const heroImageUrl =
    heroData?.imageUrl || 'https://images.unsplash.com/photo-1602989106211-81de671c23a9?q=80&w=2000';

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      toast({
        title: 'Input Belum Lengkap',
        description: 'Silakan masukkan email dan kata sandi administrator.',
        variant: 'destructive',
      });
      return;
    }

    if (
      cleanEmail === 'adminkaranggintung' ||
      cleanEmail === 'adminkaranggintung@karanggintung.id' ||
      cleanEmail === 'admin@karanggintung.id'
    ) {
      toast({
        title: 'Akses Ditolak di Portal Ini',
        description: 'Akun Admin Absensi hanya digunakan di Portal Admin Absensi (/absensi-admin/login).',
        variant: 'destructive',
      });
      return;
    }

    if (cleanEmail.endsWith('@karanggintung.id')) {
      toast({
        title: 'Akses Ditolak di Portal Ini',
        description: 'Akun Perangkat Desa untuk presensi silakan login melalui Portal Presensi Mandiri (/absensi/login).',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      if (!auth) {
        throw new Error('Layanan autentikasi Firebase belum siap. Silakan muat ulang halaman.');
      }

      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      const authedEmail = userCredential.user.email?.toLowerCase() || cleanEmail;

      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('adminEmail', authedEmail);
      localStorage.setItem('lastWorkspace', workspace);

      toast({
        title: 'Login Berhasil',
        description:
          workspace === 'website'
            ? 'Selamat datang di Panel Pengaturan Website Desa Karanggintung!'
            : 'Selamat datang di Sistem Manajemen Operasional Desa Karanggintung!',
      });

      if (workspace === 'website') {
        router.push('/admin/surat');
      } else {
        router.push('/manajemen/dashboard');
      }
    } catch (error: any) {
      console.error('Firebase Login Error:', error);

      let errorMessage = 'Email atau kata sandi salah. Silakan periksa kembali.';

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        errorMessage = 'Email atau kata sandi tidak cocok dengan akun yang terdaftar di Firebase.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Format email yang Anda masukkan tidak valid.';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'Akun administrator ini telah dinonaktifkan di Firebase Console.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Terlalu banyak percobaan gagal. Akses diblokir sementara demi keamanan.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Gagal terhubung ke server autentikasi. Silakan periksa koneksi internet Anda.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'Akses Ditolak',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectNavigation = (target: WorkspaceType) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('lastWorkspace', target);
    }
    router.push(target === 'website' ? '/admin/surat' : '/manajemen/dashboard');
  };

  const handleLogoutSession = async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminEmail');
      localStorage.removeItem('lastWorkspace');
    }
    if (auth) await auth.signOut();
    setIsAlreadyLoggedIn(false);
    toast({
      title: 'Sesi Diakhiri',
      description: 'Anda telah keluar. Silakan login kembali.',
    });
  };

  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2 bg-slate-50 font-sans">
      <div className="flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6">
        <div className="mx-auto grid w-full max-w-[440px] gap-6 bg-white p-6 sm:p-9 rounded-[2.5rem] shadow-xl border border-slate-100">
          <div className="grid gap-2 text-center">
            <div className="flex justify-center mb-1">
              <Logo />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-slate-900 uppercase tracking-tight">
              Portal Admin
            </h1>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Sistem Pengelolaan Digital &amp; Manajemen Desa Karanggintung
            </p>
          </div>

          {isAlreadyLoggedIn ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{loggedInEmail || 'Administrator Aktif'}</p>
                  <p className="text-[11px] text-emerald-700 font-medium">Sesi login aktif terverifikasi</p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogoutSession} className="h-8 px-2.5 text-xs text-red-600 hover:text-red-700 gap-1">
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleDirectNavigation('website')}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Globe className="h-5 w-5 text-emerald-700" />
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700" />
                  </div>
                  <p className="text-xs font-extrabold uppercase text-slate-900">Pengaturan Web</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">CMS, Berita &amp; Surat</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleDirectNavigation('manajemen')}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Landmark className="h-5 w-5 text-emerald-700" />
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700" />
                  </div>
                  <p className="text-xs font-extrabold uppercase text-slate-900">Manajemen Desa</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Agenda, SPPD, PBB &amp; GIS</p>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleEmailLogin} className="grid gap-4">
              {/* Pilihan Ruang Kerja */}
              <div className="grid gap-2">
                <Label className="font-bold text-[11px] uppercase tracking-wider text-slate-500">
                  Pilih Ruang Kerja Tujuan
                </Label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWorkspace('website')}
                    className={cn(
                      'p-3 rounded-xl border text-left transition-all',
                      workspace === 'website'
                        ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600/30'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Globe className={cn('h-4 w-4', workspace === 'website' ? 'text-emerald-700' : 'text-slate-400')} />
                      {workspace === 'website' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                    </div>
                    <span className="text-xs font-extrabold uppercase block text-slate-900">Pengaturan Web</span>
                    <span className="text-[10px] text-slate-500 block">CMS &amp; Layanan Surat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWorkspace('manajemen')}
                    className={cn(
                      'p-3 rounded-xl border text-left transition-all',
                      workspace === 'manajemen'
                        ? 'border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600/30'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Landmark className={cn('h-4 w-4', workspace === 'manajemen' ? 'text-emerald-700' : 'text-slate-400')} />
                      {workspace === 'manajemen' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                    </div>
                    <span className="text-xs font-extrabold uppercase block text-slate-900">Manajemen Desa</span>
                    <span className="text-[10px] text-slate-500 block">Operasional &amp; SPPD</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="email" className="font-bold text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-emerald-600" />
                  Email Administrator
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="karanggintungdesa@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="email"
                  className="h-11 rounded-xl border-slate-200 focus:ring-emerald-600 font-medium text-sm"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="password" className="font-bold text-[11px] uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-emerald-600" />
                  Kata Sandi
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan kata sandi..."
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    autoComplete="current-password"
                    className="h-11 pr-10 rounded-xl border-slate-200 focus:ring-emerald-600 font-medium text-sm"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 rounded-xl bg-emerald-700 hover:bg-emerald-600 font-black text-white shadow-lg shadow-emerald-700/20 uppercase tracking-wider text-xs transition-all hover:scale-[1.01] mt-1"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    Memverifikasi...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-white" />
                    Masuk ke {workspace === 'website' ? 'Pengaturan Website' : 'Manajemen Desa'}
                  </span>
                )}
              </Button>
            </form>
          )}

          {/* Portal Absensi Aparatur */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              <span>Portal Absensi Aparatur</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/absensi/login"
                className="p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-all group flex items-center gap-2.5"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-900 uppercase leading-tight">Absensi</p>
                  <p className="text-[9.5px] text-slate-500 truncate">GPS &amp; Selfie</p>
                </div>
              </Link>
              <Link
                href="/absensi-admin/login"
                className="p-3 rounded-xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-all group flex items-center gap-2.5"
              >
                <div className="h-8 w-8 rounded-lg bg-slate-800 text-amber-400 flex items-center justify-center shrink-0">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-900 uppercase leading-tight">Admin Absen</p>
                  <p className="text-[9.5px] text-slate-500 truncate">Monitoring</p>
                </div>
              </Link>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link href="/" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors inline-flex items-center gap-1">
              ← Kembali ke Beranda Publik
            </Link>
          </div>
        </div>
      </div>

      <div className="hidden bg-emerald-900 lg:block relative overflow-hidden">
        <Image
          src={heroImageUrl}
          alt="Desa Karanggintung"
          fill
          className="object-cover opacity-50 grayscale-[40%] hover:grayscale-0 transition-all duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-900/60 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[10px] font-black uppercase tracking-widest text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            Panel Khusus Perangkat &amp; Administrator Desa
          </div>
          <h2 className="text-4xl font-semibold font-display leading-tight italic">
            Melayani dengan Inovasi, Membangun dari Hati.
          </h2>
          <p className="font-bold uppercase tracking-[0.3em] text-white/70 text-xs">
            Pemerintah Desa Karanggintung • Gandrungmangu, Cilacap
          </p>
        </div>
      </div>
    </div>
  );
}
