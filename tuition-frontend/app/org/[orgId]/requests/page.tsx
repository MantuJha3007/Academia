'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import axiosInstance from '@/lib/axiosInstance';
import { Batch } from '@/types/batch';
import { EnrollmentRequest, EnrollmentRole, PopulatedBatchSummary } from '@/types/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, XCircle, Loader2, UserPlus, Clock } from 'lucide-react';

export default function OrgRequestsPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const [tab, setTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const { data: requests, loading, refetch } = useFetch<EnrollmentRequest[]>(
    orgId ? `/orgs/${orgId}/requests?status=${tab}` : null
  );
  const { data: batches } = useFetch<Batch[]>(orgId ? `/orgs/${orgId}/batches` : null);

  const [actionId, setActionId] = useState<string | null>(null);
  const [directOpen, setDirectOpen] = useState(false);
  const [directSaving, setDirectSaving] = useState(false);
  const [directForm, setDirectForm] = useState({
    email: '',
    batchId: '',
    role: 'STUDENT' as EnrollmentRole,
  });

  const handleAction = async (id: string, approve: boolean) => {
    setActionId(id);
    try {
      await axiosInstance.put(`/enroll/requests/${id}/${approve ? 'approve' : 'reject'}`, {});
      toast.success(approve ? 'Member approved and enrolled!' : 'Request rejected');
      refetch();
    } catch {
      toast.error('Failed to update request');
    } finally {
      setActionId(null);
    }
  };

  const handleDirectEnroll = async () => {
    if (!directForm.email.trim() || !directForm.batchId) {
      toast.error('Email and batch are required');
      return;
    }
    setDirectSaving(true);
    try {
      await axiosInstance.post('/enroll/direct', {
        email: directForm.email.trim(),
        batchId: directForm.batchId,
        role: directForm.role,
      });
      toast.success('User directly enrolled in batch!');
      setDirectOpen(false);
      setDirectForm({ email: '', batchId: '', role: 'STUDENT' });
      refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to enroll user';
      toast.error(msg);
    } finally {
      setDirectSaving(false);
    }
  };

  const list = requests || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Join Requests</h1>
          <p className="text-muted-foreground mt-1">
            Review invite-code join requests or directly add existing users by email
          </p>
        </div>

        <Dialog open={directOpen} onOpenChange={setDirectOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" /> Direct Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Direct Enroll User</DialogTitle>
              <DialogDescription>
                Add a registered Academia user directly to a batch without waiting for an invite code request.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>User Email</Label>
                <Input
                  type="email"
                  placeholder="priya@academia.com"
                  value={directForm.email}
                  onChange={(e) => setDirectForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Batch</Label>
                <Select
                  value={directForm.batchId}
                  onValueChange={(v) => v && setDirectForm((p) => ({ ...p, batchId: v }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select batch..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(batches || []).map((b) => (
                      <SelectItem key={b._id} value={b._id}>
                        {b.name} — {b.subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Role in Batch</Label>
                <Select
                  value={directForm.role}
                  onValueChange={(v) => v && setDirectForm((p) => ({ ...p, role: v as EnrollmentRole }))}
                >
                  <SelectTrigger className="w-full">
                    <span>{directForm.role === 'TEACHER' ? 'Teacher' : 'Student'}</span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STUDENT">Student</SelectItem>
                    <SelectItem value="TEACHER">Teacher</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDirectOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleDirectEnroll} disabled={directSaving}>
                {directSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Enroll User
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={tab} onValueChange={(v) => v && setTab(v as 'PENDING' | 'APPROVED' | 'REJECTED')}>
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="APPROVED">Approved</TabsTrigger>
          <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{tab.charAt(0) + tab.slice(1).toLowerCase()} Requests ({list.length})</CardTitle>
              <CardDescription>
                {tab === 'PENDING'
                  ? 'Awaiting your approval'
                  : `Requests you have ${tab.toLowerCase()}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
                </div>
              ) : list.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No {tab.toLowerCase()} requests found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {list.map((req) => {
                    const reqUser = typeof req.userId === 'object' ? req.userId : null;
                    const reqBatch =
                      typeof req.batchId === 'object' ? (req.batchId as PopulatedBatchSummary) : null;
                    return (
                      <div
                        key={req._id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-muted/40 border border-border"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm">{reqUser?.name || 'User'}</p>
                            <Badge
                              variant="outline"
                              className={
                                req.role === 'TEACHER'
                                  ? 'border-blue-500/30 text-blue-400 bg-blue-500/10'
                                  : 'border-green-500/30 text-green-400 bg-green-500/10'
                              }
                            >
                              {req.role}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {reqUser?.email} · Batch: <strong className="text-foreground">{reqBatch?.name}</strong> · Code:{' '}
                            <span className="font-mono">{req.inviteCode}</span>
                          </p>
                          {req.message && (
                            <p className="text-xs text-muted-foreground italic mt-1">
                              &ldquo;{req.message}&rdquo;
                            </p>
                          )}
                        </div>

                        {tab === 'PENDING' ? (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-400 border-red-500/30 hover:bg-red-500/10"
                              disabled={actionId === req._id}
                              onClick={() => handleAction(req._id, false)}
                            >
                              {actionId === req._id ? (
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
                              disabled={actionId === req._id}
                              onClick={() => handleAction(req._id, true)}
                            >
                              {actionId === req._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
                                </>
                              )}
                            </Button>
                          </div>
                        ) : (
                          <Badge
                            variant="outline"
                            className={
                              req.status === 'APPROVED'
                                ? 'border-green-500/30 text-green-400 bg-green-500/10'
                                : 'border-red-500/30 text-red-400 bg-red-500/10'
                            }
                          >
                            {req.status}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
