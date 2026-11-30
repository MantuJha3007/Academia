'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle, XCircle, AlertCircle, Loader2, Calendar } from 'lucide-react';

interface LeaveItem {
  _id: string;
  date: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  teacherId: { _id: string; name: string; email?: string };
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  APPROVED: 'bg-green-500/20 text-green-400 border-green-500/30',
  REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  PENDING: <AlertCircle className="w-4 h-4" />,
  APPROVED: <CheckCircle className="w-4 h-4" />,
  REJECTED: <XCircle className="w-4 h-4" />,
};

export default function OrgLeaveApprovalsPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const { data: leaves, loading, refetch } = useFetch<LeaveItem[]>(
    orgId ? `/leave?orgId=${orgId}` : null
  );
  const [actionId, setActionId] = useState<string | null>(null);

  const handleApprove = async (id: string, approve: boolean) => {
    setActionId(id);
    try {
      await axiosInstance.put(`/leave/${id}/approve`, {
        status: approve ? 'APPROVED' : 'REJECTED',
      });
      toast.success(approve ? 'Leave approved!' : 'Leave rejected!');
      refetch();
    } catch {
      toast.error('Failed to update leave status');
    } finally {
      setActionId(null);
    }
  };

  const pending = (leaves || []).filter((l) => l.status === 'PENDING');
  const decided = (leaves || []).filter((l) => l.status !== 'PENDING');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leave Approvals</h1>
        <p className="text-muted-foreground mt-1">
          Review and approve leave requests from teachers in this organization
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            Pending Requests ({pending.length})
          </CardTitle>
          <CardDescription>These leave requests are awaiting your decision</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
            </div>
          ) : pending.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-500/40" />
              <p>No pending leave requests</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pending.map((leave) => (
                <div
                  key={leave._id}
                  className="flex items-start justify-between p-4 bg-muted/40 rounded-xl border border-amber-500/20"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-500/10 rounded-lg mt-0.5">
                      <Calendar className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{leave.teacherId?.name}</p>
                      <p className="text-xs text-muted-foreground">{leave.teacherId?.email}</p>
                      <p className="text-sm mt-1">
                        {new Date(leave.date).toLocaleDateString('en-IN', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 italic">
                        &ldquo;{leave.reason}&rdquo;
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-400 border-red-500/30 hover:bg-red-500/10"
                      disabled={actionId === leave._id}
                      onClick={() => handleApprove(leave._id, false)}
                    >
                      {actionId === leave._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      disabled={actionId === leave._id}
                      onClick={() => handleApprove(leave._id, true)}
                    >
                      {actionId === leave._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {decided.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Past Decisions</CardTitle>
            <CardDescription>Already approved or rejected requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {decided.map((leave) => (
                <div
                  key={leave._id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-1.5 rounded-lg ${
                        leave.status === 'APPROVED' ? 'bg-green-500/10' : 'bg-red-500/10'
                      }`}
                    >
                      {STATUS_ICONS[leave.status]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {leave.teacherId?.name} —{' '}
                        <span className="text-muted-foreground font-normal">
                          {new Date(leave.date).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground italic">
                        &ldquo;{leave.reason}&rdquo;
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_COLORS[leave.status]}`}
                  >
                    {leave.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
