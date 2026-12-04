'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import Spinner from '@/components/ui/Spinner';
import { getToken } from '@/utils/session';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === '/login';
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getToken();

    if (isLogin) {
      if (token) {
        router.replace('/dashboard');
        return;
      }
      setReady(true);
      return;
    }

    if (!token) {
      router.replace('/login');
      return;
    }

    setReady(true);
  }, [isLogin, pathname, router]);

  if (isLogin) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <Spinner /> Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <MobileNav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
