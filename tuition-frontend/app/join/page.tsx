'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useFetch } from '@/hooks/useFetch';
import axiosInstance from '@/lib/axiosInstance';
import { EnrollmentRequest, EnrollmentRole, PopulatedBatchSummary } from '@/types/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft, Ticket, Loader2, BookOpen, GraduationCap,
  Clock, CheckCircle, XCircle, ArrowRight,
} from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  APPROVED: 'bg-green-500/20 text-green-300 border-green-500/30',
  REJECTED: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export default function JoinBatchPage() {
  const { isInitialized, isAuthenticated, enrollments } = useAuth(true);
  const { data: requests, loading: reqLoading, refetch } = useFetch<EnrollmentRequest[]>('/enroll/my-requests');

  const [inviteCode, setInviteCode] = useState('');
  const [role, setRole] = useState<EnrollmentRole>('STUDENT');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isInitialized || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
      </div>
    );
  }

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      toast.error('Please enter a batch invite code');
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post('/enroll/request', {
        inviteCode: inviteCode.trim().toUpperCase(),
        role,
        message: message.trim() || undefined,
      });
      toast.success('Join request submitted! Waiting for owner approval.');
      setInviteCode('');
      setMessage('');
      refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to submit join request';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030308] text-white p-6">
      <div className="max-w-3xl mx-auto space-y-8 py-4">
        <Link href="/hub" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Hub
        </Link>

        {/* Submit Invite Code */}
        <Card className="bg-white/3 border-white/10">
          <CardHeader>
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center mb-2">
              <Ticket className="w-6 h-6 text-cyan-400" />
            </div>
            <CardTitle className="text-2xl">Join a Batch</CardTitle>
            <CardDescription>
              Enter the invite code shared by the organization owner. Once approved, the batch will appear on your hub.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="space-y-5">
              <div className="space-y-1.5">
                <Label>Invite Code</Label>
                <Input
                  placeholder="e.g., MATH-XK92"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  required
                  className="bg-white/5 border-white/10 uppercase tracking-widest font-mono text-base h-11"
                />
              </div>

              <div className="space-y-2">
                <Label>Join As</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('STUDENT')}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      role === 'STUDENT'
                        ? 'border-green-500/50 bg-green-500/10'
                        : 'border-white/10 bg-white/3 hover:border-white/20'
                    }`}
                  >
                    <GraduationCap className={`w-5 h-5 mb-2 ${role === 'STUDENT' ? 'text-green-400' : 'text-white/50'}`} />
                    <p className="font-semibold text-sm">Student</p>
                    <p className="text-xs text-white/45 mt-0.5">Track attendance, fees &amp; rate teachers</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('TEACHER')}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      role === 'TEACHER'
                        ? 'border-blue-500/50 bg-blue-500/10'
                        : 'border-white/10 bg-white/3 hover:border-white/20'
                    }`}
                  >
                    <BookOpen className={`w-5 h-5 mb-2 ${role === 'TEACHER' ? 'text-blue-400' : 'text-white/50'}`} />
                    <p className="font-semibold text-sm">Teacher</p>
                    <p className="text-xs text-white/45 mt-0.5">Log lectures, mark attendance &amp; leaves</p>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>
                  Note for Owner <span className="text-muted-foreground font-normal">(optional)</span>
                </Label>
                <Textarea
                  placeholder="Hi, joining the morning Science batch..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={2}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending Request...
                  </>
                ) : (
                  'Request to Join Batch'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Join Request History */}
        <Card className="bg-white/3 border-white/10">
          <CardHeader>
            <CardTitle className="text-lg">My Join Requests</CardTitle>
            <CardDescription>Track approval status for batches you&apos;ve requested to join</CardDescription>
          </CardHeader>
          <CardContent>
            {reqLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}
              </div>
            ) : (requests || []).length === 0 ? (
              <p className="text-sm text-white/40 text-center py-6">No join requests yet.</p>
            ) : (
              <div className="space-y-3">
                {(requests || []).map((req) => {
                  const batch = req.batchId as PopulatedBatchSummary;
                  const orgName =
                    typeof batch === 'object' && typeof batch.organizationId === 'object'
                      ? batch.organizationId?.name
                      : '';
                  return (
                    <div
                      key={req._id}
                      className="flex items-center justify-between p-4 rounded-xl bg-white/3 border border-white/8"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {req.status === 'PENDING' && <Clock className="w-4 h-4 text-amber-400" />}
                          {req.status === 'APPROVED' && <CheckCircle className="w-4 h-4 text-green-400" />}
                          {req.status === 'REJECTED' && <XCircle className="w-4 h-4 text-red-400" />}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {typeof batch === 'object' ? batch.name : 'Batch'}{' '}
                            <span className="text-xs text-white/40">({req.role})</span>
                          </p>
                          <p className="text-xs text-white/45">
                            {orgName ? `${orgName} · ` : ''}Code: <span className="font-mono">{req.inviteCode}</span>
                          </p>
                          {req.message && (
                            <p className="text-xs text-white/40 italic mt-1">&ldquo;{req.message}&rdquo;</p>
                          )}
                        </div>
                      </div>
                      <Badge variant="outline" className={STATUS_BADGE[req.status]}>
                        {req.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Enrollments Quick List */}
        {enrollments.length > 0 && (
          <Card className="bg-white/3 border-white/10">
            <CardHeader>
              <CardTitle className="text-lg">Active Enrollments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {enrollments.map((e) => {
                const batch = e.batchId as PopulatedBatchSummary;
                if (!batch || typeof batch === 'string') return null;
                return (
                  <Link key={e._id} href={`/batch/${batch._id}`}>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/3 hover:bg-white/6 border border-white/8 transition-colors">
                      <div>
                        <p className="text-sm font-medium">{batch.name}</p>
                        <p className="text-xs text-white/45">
                          {batch.standard} · {batch.subject} · {e.role}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/40" />
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
