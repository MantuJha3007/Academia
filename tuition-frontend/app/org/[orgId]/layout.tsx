'use client';

import { useParams } from 'next/navigation';
import { useOrgOwner } from '@/hooks/useAuth';
import { useFetch } from '@/hooks/useFetch';
import { Sidebar } from '@/components/shared/Sidebar';
import { Skeleton } from '@/components/ui/skeleton';

interface OrgDashboardStats {
  stats: {
    pendingRequestsCount: number;
  };
}

export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';
  const { org, isOwner, loading } = useOrgOwner(orgId);
  const { data: dash } = useFetch<OrgDashboardStats>(
    isOwner ? `/orgs/${orgId}/dashboard` : null
  );

  if (loading || !isOwner || !org) {
    return (
      <div className="flex h-screen bg-background items-center justify-center p-6">
        <Skeleton className="w-64 h-full mr-6" />
        <Skeleton className="flex-1 h-full" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        mode="org"
        orgId={orgId}
        orgName={org.name}
        pendingRequestsCount={dash?.stats?.pendingRequestsCount ?? org.pendingRequestsCount}
      />
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
