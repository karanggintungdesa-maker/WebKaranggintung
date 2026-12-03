import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import { FaviconManager } from '@/components/favicon-manager';
import { Inter, Lora, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';

const sans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const hero = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-hero',
});

const display = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-display',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'PELAYANAN DESA KARANGGINTUNG',
  description: 'Aplikasi Pelayanan Publik & Manajemen Digital Pemerintah Desa Karanggintung',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${hero.variable} ${display.variable} ${mono.variable} font-sans antialiased relative min-h-screen overflow-x-hidden bg-[#F7F9F8] text-slate-900`}
        suppressHydrationWarning
      >
        <FirebaseClientProvider>
          <FaviconManager />
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
