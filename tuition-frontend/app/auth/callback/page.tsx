'use client';

import { useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { GraduationCap } from 'lucide-react';

function AuthCallbackHandler() {
  const router = useRouter();
  const params = useSearchParams();
  const { loginWithToken } = useAuthStore();
  const handledRef = useRef(false);

  useEffect(() => {
    // Guard against React Strict Mode double-mount wiping ?token= on the 2nd pass
    if (handledRef.current) return;
    handledRef.current = true;

    const token = params.get('token');
    const error = params.get('error');

    // Remove token from browser URL immediately after capturing it
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/auth/callback');
    }

    if (error) {
      toast.error(error);
      router.replace('/login');
      return;
    }

    if (!token) {
      toast.error('Authentication callback missing token');
      router.replace('/login');
      return;
    }

    loginWithToken(token)
      .then(() => {
        toast.success('Signed in with Google!');
        router.replace('/hub');
      })
      .catch(() => {
        toast.error('Failed to complete Google sign-in');
        router.replace('/login');
      });
  }, [params, loginWithToken, router]);

  return (
    <div className="min-h-screen bg-[#030308] flex flex-col items-center justify-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/30 animate-pulse">
        <GraduationCap className="w-7 h-7 text-white" />
      </div>
      <p className="text-white/60 text-sm">Completing Google sign-in...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#030308] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <AuthCallbackHandler />
    </Suspense>
  );
}
