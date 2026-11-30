'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface LeaveItem {
  _id: string;
  date: string;
  reason: string;
  status: string;
}

const STATUS_ICONS: Record<string, React.ReactNode> = {
  PENDING: <AlertCircle className="w-4 h-4 text-amber-400" />,
  APPROVED: <CheckCircle className="w-4 h-4 text-green-400" />,
  REJECTED: <XCircle className="w-4 h-4 text-red-400" />,
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  APPROVED: 'bg-green-500/20 text-green-400 border-green-500/30',
  REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function BatchTeacherLeavePage() {
  const { data: leaves, loading, refetch } = useFetch<LeaveItem[]>('/leave/my');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleApply = async () => {
    if (!date || !reason.trim()) {
      toast.error('Date and reason are required');
      return;
    }
    setSubmitting(true);
    try {
      await axiosInstance.post('/leave/apply', { date, reason });
      toast.success('Leave application submitted!');
      setDate('');
      setReason('');
      refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to apply leave';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leave Management</h1>
        <p className="text-muted-foreground mt-1">Apply for leave and track your requests</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Apply for Leave</CardTitle>
          <CardDescription>Requests will be reviewed by the organization owner</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Reason</Label>
              <Input
                placeholder="Medical appointment, personal work, etc."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleApply} disabled={submitting}>
            {submitting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Calendar className="w-4 h-4 mr-2" />
            )}
            Submit Application
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Leave History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : (leaves || []).length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No leave requests yet</p>
          ) : (
            <div className="space-y-3">
              {(leaves || []).map((leave) => (
                <div
                  key={leave._id}
                  className="flex items-center justify-between p-4 bg-muted/40 rounded-xl border border-border/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{STATUS_ICONS[leave.status]}</div>
                    <div>
                      <p className="font-medium text-sm">
                        {new Date(leave.date).toLocaleDateString('en-IN', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{leave.reason}</p>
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
