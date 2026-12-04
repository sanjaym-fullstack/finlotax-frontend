'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { cn } from '@/utils/cn';
import { clearSession, getStoredUser } from '@/utils/session';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: '▚' },
  { href: '/requests', label: 'Service Requests', icon: '☰' },
  { href: '/requests/new', label: 'Create Request', icon: '+' },
];

const isActive = (pathname, href) => {
  if (href === '/dashboard') return pathname === '/dashboard';
  if (href === '/requests') return pathname === '/requests' || /^\/requests\/\d+/.test(pathname);
  return pathname === href;
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const handleLogout = () => {
    clearSession();
    router.replace('/login');
  };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden h-screen w-64 flex-col overflow-hidden border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 px-6">
          <Link
            href="/dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white"
          >
            FL
          </Link>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-slate-900">FinloTax</p>
            <p className="text-xs text-slate-500">Request Manager</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-hidden p-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
                  active
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                <span className="w-5 text-center text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-slate-200 p-4">
          {user?.email && (
            <p className="mb-3 truncate text-xs text-slate-500" title={user.email}>
              {user.email}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-400">FinloTax © {new Date().getFullYear()}</p>
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmLogout}
        title="Log out?"
        description="You will be signed out of FinloTax and need to sign in again."
        confirmLabel="Log out"
        cancelLabel="Stay signed in"
        confirmVariant="danger"
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}
