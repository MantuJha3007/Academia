'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export const useAuth = (redirectIfUnauthenticated = true) => {
  const {
    user,
    accessToken,
    isAuthenticated,
    isInitialized,
    organizations,
    enrollments,
    refreshSession,
    fetchProfile,
    logout,
    logoutAll,
  } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isInitialized) {
      refreshSession();
    }
  }, [isInitialized, refreshSession]);

  useEffect(() => {
    if (isInitialized && !isAuthenticated && redirectIfUnauthenticated) {
      router.replace('/login');
    }
  }, [isInitialized, isAuthenticated, redirectIfUnauthenticated, router]);

  return {
    user,
    accessToken,
    isAuthenticated,
    isInitialized,
    organizations,
    enrollments,
    fetchProfile,
    logout,
    logoutAll,
  };
};

export const useOrgOwner = (orgId: string) => {
  const { organizations, isInitialized, isAuthenticated } = useAuth(true);
  const router = useRouter();

  const org = organizations.find((o) => o._id === orgId) || null;
  const isOwner = Boolean(org);
  const loading = !isInitialized;

  useEffect(() => {
    if (isInitialized && isAuthenticated && orgId && !org) {
      router.replace('/hub');
    }
  }, [isInitialized, isAuthenticated, orgId, org, router]);

  return { org, isOwner, loading };
};
