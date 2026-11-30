'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { Batch } from '@/types/batch';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  BookOpen, Plus, Clock, DollarSign, Copy, RefreshCw,
  Power, Users, ArrowRight,
} from 'lucide-react';

export default function OrgBatchesPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const { data: batches, loading, refetch } = useFetch<Batch[]>(
    orgId ? `/orgs/${orgId}/batches` : null
  );

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyCodeId, setBusyCodeId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    standard: '',
    subject: '',
    totalCourseFee: '',
  });

  const handleCreate = async () => {
    if (!form.name || !form.standard || !form.subject || !form.totalCourseFee) {
      toast.error('All fields are required');
      return;
    }
    setSaving(true);
    try {
      await axiosInstance.post(`/orgs/${orgId}/batches`, {
        name: form.name,
        standard: form.standard,
        subject: form.subject,
        totalCourseFee: Number(form.totalCourseFee),
      });
      toast.success('Batch created with invite code!');
      setOpen(false);
      setForm({ name: '', standard: '', subject: '', totalCourseFee: '' });
      refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to create batch';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyCode = (code?: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    toast.success(`Copied invite code: ${code}`);
  };

  const handleRegenerateCode = async (batchId: string) => {
    setBusyCodeId(batchId);
    try {
      const res = await axiosInstance.post<{ data: { inviteCode: string } }>(
        `/batches/${batchId}/regenerate-code`,
        {}
      );
      toast.success(`New invite code: ${res.data.data.inviteCode}`);
      refetch();
    } catch {
      toast.error('Failed to regenerate invite code');
    } finally {
      setBusyCodeId(null);
    }
  };

  const handleToggleCode = async (batchId: string) => {
    setBusyCodeId(batchId);
    try {
      const res = await axiosInstance.patch<{ data: { inviteCodeActive: boolean } }>(
        `/batches/${batchId}/toggle-code`,
        {}
      );
      toast.success(
        `Invite code ${res.data.data.inviteCodeActive ? 'activated' : 'deactivated'}`
      );
      refetch();
    } catch {
      toast.error('Failed to toggle invite code');
    } finally {
      setBusyCodeId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Batches</h1>
          <p className="text-muted-foreground mt-1">
            Create batches, share invite codes, and manage schedules
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Batch
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Batch</DialogTitle>
              <DialogDescription>
                An invite code will be auto-generated so teachers and students can join.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Batch Name</Label>
                <Input
                  placeholder="Science Morning Batch"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Standard / Class</Label>
                  <Input
                    placeholder="Class 12"
                    value={form.standard}
                    onChange={(e) => setForm((p) => ({ ...p, standard: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Subject</Label>
                  <Input
                    placeholder="Mathematics"
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Total Course Fee (₹)</Label>
                <Input
                  type="number"
                  placeholder="24000"
                  value={form.totalCourseFee}
                  onChange={(e) => setForm((p) => ({ ...p, totalCourseFee: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={saving}>
                {saving ? 'Creating...' : 'Create Batch'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(batches || []).map((batch) => (
            <Card key={batch._id} className="hover:shadow-lg transition-shadow flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{batch.name}</CardTitle>
                    <CardDescription>
                      {batch.standard} · {batch.subject}
                    </CardDescription>
                  </div>
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <DollarSign className="w-4 h-4 text-green-500" />
                      Fee: <strong className="text-foreground">₹{batch.totalCourseFee.toLocaleString()}</strong>
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
                      <Users className="w-3.5 h-3.5" />
                      {batch.teacherCount ?? 0} Teacher(s) · {batch.studentCount ?? 0} Student(s)
                    </span>
                  </div>

                  {/* Invite Code Control Panel */}
                  <div className="p-3 rounded-xl bg-muted/50 border border-border space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Invite Code
                      </span>
                      <Badge
                        variant="outline"
                        className={
                          batch.inviteCodeActive
                            ? 'border-green-500/30 text-green-400 bg-green-500/10 text-[10px]'
                            : 'border-red-500/30 text-red-400 bg-red-500/10 text-[10px]'
                        }
                      >
                        {batch.inviteCodeActive ? 'Active' : 'Disabled'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-sm font-bold tracking-wider font-mono text-primary">
                        {batch.inviteCode || '—'}
                      </code>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => handleCopyCode(batch.inviteCode)}
                          title="Copy invite code"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          disabled={busyCodeId === batch._id}
                          onClick={() => handleToggleCode(batch._id)}
                          title={batch.inviteCodeActive ? 'Disable invite code' : 'Enable invite code'}
                        >
                          <Power
                            className={`w-3.5 h-3.5 ${
                              batch.inviteCodeActive ? 'text-green-400' : 'text-muted-foreground'
                            }`}
                          />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          disabled={busyCodeId === batch._id}
                          onClick={() => handleRegenerateCode(batch._id)}
                          title="Regenerate invite code"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              busyCodeId === batch._id ? 'animate-spin' : ''
                            }`}
                          />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {batch.timetable.length > 0 && (
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>Schedule</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {batch.timetable.map((slot, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-muted rounded-md">
                            {slot.day} {slot.startTime}–{slot.endTime}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <Link href={`/batch/${batch._id}`} className="pt-2">
                  <Button variant="outline" className="w-full justify-between">
                    Manage Batch &amp; Members
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
          {(batches || []).length === 0 && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">
              No batches yet. Create your first batch to generate an invite code!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
