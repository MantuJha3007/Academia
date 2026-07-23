'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Sidebar } from '@/components/shared/Sidebar';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, user, hydrateFromStorage } = useAuthStore();

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (user && user.role !== 'TEACHER') {
      router.replace('/login');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || !user) return null;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar role="TEACHER" />
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 max-w-4xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
