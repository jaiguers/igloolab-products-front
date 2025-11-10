'use client';

import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import useAuthGuard from '@/hooks/useAuthGuard';

interface DashboardShellProps {
  title: string;
  description?: string;
  children: ReactNode;
}

const DashboardShell = ({ title, description, children }: DashboardShellProps) => {
  useAuthGuard();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar />
      <main className="flex-1 px-10 py-8">
        <header className="mb-8">
          <h2 className="text-3xl font-semibold">{title}</h2>
          {description ? <p className="mt-2 text-slate-500">{description}</p> : null}
        </header>
        <section className="rounded-xl bg-white p-6 shadow-sm">{children}</section>
      </main>
    </div>
  );
};

export default DashboardShell;

