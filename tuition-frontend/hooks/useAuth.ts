'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types/user';

export const useAuth = (requiredRole?: UserRole | UserRole[]) => {
  const { user, token, isAuthenticated, hydrateFromStorage, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (requiredRole) {
      const allowed = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      if (user && !allowed.includes(user.role)) {
        // Redirect to their own dashboard
        const roleRoutes: Record<UserRole, string> = {
          OWNER: '/owner/dashboard',
          TEACHER: '/teacher/dashboard',
          STUDENT: '/student/dashboard',
        };
        router.replace(roleRoutes[user.role] || '/login');
      }
    }
  }, [isAuthenticated, user, requiredRole, router]);

  return { user, token, isAuthenticated, logout };
};
