import React from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { User } from '@/types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  user?: User;
}

export function DashboardLayout({ children, title, user }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar userRole={user?.role} />
      <div className="flex flex-1 flex-col md:ml-64">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
} 