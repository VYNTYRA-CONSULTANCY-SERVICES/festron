import type { ReactNode } from 'react';
import UserHeader from '@/components/UserHeader';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <UserHeader />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-muted/20">
        {children}
      </main>
    </div>
  );
}
