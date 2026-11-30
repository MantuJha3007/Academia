'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useFetch } from '@/hooks/useFetch';
import { BatchDetailResponse } from '@/types/batch';
import { Sidebar } from '@/components/shared/Sidebar';
import { Skeleton } from '@/components/ui/skeleton';

export default function BatchLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ batchId: string }>();
  const batchId = params?.batchId || '';
  const router = useRouter();

  const { isInitialized, isAuthenticated } = useAuth(true);
  const { data: detail, loading, error } = useFetch<BatchDetailResponse>(
    batchId ? `/batches/${batchId}` : null
  );

  useEffect(() => {
    if (error) {
      toast.error(error);
      router.replace('/hub');
    }
  }, [error, router]);

  if (!isInitialized || !isAuthenticated || loading || !detail) {
    return (
      <div className="flex h-screen bg-background items-center justify-center p-6">
        <Skeleton className="w-64 h-full mr-6" />
        <Skeleton className="flex-1 h-full" />
      </div>
    );
  }

  const orgId =
    typeof detail.batch.organizationId === 'object'
      ? detail.batch.organizationId._id
      : detail.batch.organizationId;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        mode="batch"
        batchId={batchId}
        batchName={detail.batch.name}
        batchRole={detail.myRole}
        orgId={orgId}
      />
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
