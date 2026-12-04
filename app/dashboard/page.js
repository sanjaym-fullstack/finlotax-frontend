import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import DashboardStats from '@/components/dashboard/DashboardStats';
import RecentRequests from '@/components/dashboard/RecentRequests';

const QUICK_LINKS = [
  {
    href: '/requests/new',
    title: 'Create a request',
    description: 'Log a new client service request with priority and due date.',
    icon: '+',
  },
  {
    href: '/requests',
    title: 'Manage requests',
    description: 'Search, filter, update status and delete service requests.',
    icon: '☰',
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of all client service requests."
        actions={
          <Link
            href="/requests/new"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-700"
          >
            <span className="text-base leading-none">+</span>
            New Request
          </Link>
        }
      />

      <DashboardStats />

      <RecentRequests />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group rounded-xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-md"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-lg text-brand-700">
                {link.icon}
              </span>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 group-hover:text-brand-700">
                  {link.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{link.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
