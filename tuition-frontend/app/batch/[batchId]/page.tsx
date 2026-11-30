'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import axiosInstance from '@/lib/axiosInstance';
import { BatchDetailResponse } from '@/types/batch';
import { EnrollmentRole } from '@/types/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import {
  BookOpen, Clock, Copy, DollarSign, Loader2, Power, RefreshCw,
  Trash2, UserPlus, Users, Video, Calendar, Star,
} from 'lucide-react';

export default function BatchDetailPage() {
  const params = useParams<{ batchId: string }>();
  const batchId = params?.batchId || '';

  const { data: detail, loading, refetch } = useFetch<BatchDetailResponse>(
    batchId ? `/batches/${batchId}` : null
  );

  const [busyCode, setBusyCode] = useState(false);
  const [directOpen, setDirectOpen] = useState(false);
  const [directSaving, setDirectSaving] = useState(false);
  const [directForm, setDirectForm] = useState({ email: '', role: 'STUDENT' as EnrollmentRole });

  const [ttOpen, setTtOpen] = useState(false);
  const [ttSaving, setTtSaving] = useState(false);
  const [slot, setSlot] = useState({ day: 'Monday', startTime: '09:00', endTime: '10:30' });

  if (loading || !detail) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { batch, teachers, students, myRole } = detail;
  const orgName =
    typeof batch.organizationId === 'object' ? batch.organizationId.name : 'Organization';

  const handleCopy = () => {
    if (!batch.inviteCode) return;
    navigator.clipboard.writeText(batch.inviteCode);
    toast.success(`Copied invite code: ${batch.inviteCode}`);
  };

  const handleRegenerate = async () => {
    setBusyCode(true);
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
      setBusyCode(false);
    }
  };

  const handleToggleCode = async () => {
    setBusyCode(true);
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
      setBusyCode(false);
    }
  };

  const handleDirectEnroll = async () => {
    if (!directForm.email.trim()) {
      toast.error('Email is required');
      return;
    }
    setDirectSaving(true);
    try {
      await axiosInstance.post('/enroll/direct', {
        email: directForm.email.trim(),
        batchId,
        role: directForm.role,
      });
      toast.success('Member added to batch!');
      setDirectOpen(false);
      setDirectForm({ email: '', role: 'STUDENT' });
      refetch();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to enroll member';
      toast.error(msg);
    } finally {
      setDirectSaving(false);
    }
  };

  const handleRemoveMember = async (enrollmentId: string, name: string) => {
    if (!confirm(`Remove ${name} from ${batch.name}?`)) return;
    try {
      await axiosInstance.delete(`/enroll/${enrollmentId}`);
      toast.success(`${name} removed from batch`);
      refetch();
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const handleAddTimetableSlot = async () => {
    setTtSaving(true);
    try {
      const updatedTimetable = [...batch.timetable, slot];
      await axiosInstance.put(`/batches/${batchId}/timetable`, {
        timetable: updatedTimetable,
      });
      toast.success('Schedule updated!');
      setTtOpen(false);
      refetch();
    } catch {
      toast.error('Failed to update timetable');
    } finally {
      setTtSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-bold">{batch.name}</h1>
            <Badge variant="outline">{myRole}</Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            {orgName} · {batch.standard} · {batch.subject}
          </p>
        </div>

        {myRole === 'OWNER' && (
          <Dialog open={directOpen} onOpenChange={setDirectOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="w-4 h-4 mr-2" /> Direct Add Member
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>Add Member to {batch.name}</DialogTitle>
                <DialogDescription>
                  Enroll a registered Academia user directly by email.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label>User Email</Label>
                  <Input
                    type="email"
                    placeholder="user@academia.com"
                    value={directForm.email}
                    onChange={(e) => setDirectForm((p) => ({ ...p, email: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Role</Label>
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
                  Add Member
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Role Quick Actions */}
      {myRole === 'TEACHER' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href={`/batch/${batchId}/lectures`}>
            <Card className="hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-xl">
                  <Video className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold">Log Lecture &amp; Attendance</p>
                  <p className="text-xs text-muted-foreground">Start a lecture and mark student attendance</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href={`/batch/${batchId}/leave`}>
            <Card className="hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 rounded-xl">
                  <Calendar className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <p className="font-semibold">Apply for Leave</p>
                  <p className="text-xs text-muted-foreground">Submit or check leave applications</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      )}

      {myRole === 'STUDENT' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href={`/batch/${batchId}/fees`}>
            <Card className="hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-green-500/10 rounded-xl">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="font-semibold">My Attendance &amp; Fees</p>
                  <p className="text-xs text-muted-foreground">View monthly attendance &amp; pending installments</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link href={`/batch/${batchId}/review`}>
            <Card className="hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-amber-500/10 rounded-xl">
                  <Star className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <p className="font-semibold">Rate Teacher</p>
                  <p className="text-xs text-muted-foreground">Submit your weekly feedback</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      )}

      {/* Invite Code Panel (Owner Only) */}
      {myRole === 'OWNER' && (
        <Card className="border-primary/25 bg-primary/5">
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Batch Invite Code
              </p>
              <div className="flex items-center gap-3 mt-1">
                <code className="text-2xl font-bold tracking-widest font-mono text-primary">
                  {batch.inviteCode}
                </code>
                <Badge
                  variant="outline"
                  className={
                    batch.inviteCodeActive
                      ? 'border-green-500/30 text-green-400 bg-green-500/10'
                      : 'border-red-500/30 text-red-400 bg-red-500/10'
                  }
                >
                  {batch.inviteCodeActive ? 'Active' : 'Disabled'}
                </Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy
              </Button>
              <Button variant="outline" size="sm" onClick={handleToggleCode} disabled={busyCode}>
                <Power className="w-3.5 h-3.5 mr-1.5" />
                {batch.inviteCodeActive ? 'Disable' : 'Enable'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleRegenerate} disabled={busyCode}>
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${busyCode ? 'animate-spin' : ''}`} />
                Regenerate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Batch Info & Schedule */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="w-5 h-5 text-primary" /> Course Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Standard</span>
              <span className="font-medium">{batch.standard}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subject</span>
              <span className="font-medium">{batch.subject}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Course Fee</span>
              <span className="font-semibold text-green-400">
                ₹{batch.totalCourseFee.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="w-5 h-5 text-primary" /> Timetable
            </CardTitle>
            {myRole === 'OWNER' && (
              <Dialog open={ttOpen} onOpenChange={setTtOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">Add Slot</Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Add Timetable Slot</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 py-2">
                    <div className="space-y-1.5">
                      <Label>Day</Label>
                      <Select value={slot.day} onValueChange={(v) => v && setSlot((p) => ({ ...p, day: v }))}>
                        <SelectTrigger className="w-full"><span>{slot.day}</span></SelectTrigger>
                        <SelectContent>
                          {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>Start Time</Label>
                        <Input type="time" value={slot.startTime} onChange={(e) => setSlot((p) => ({ ...p, startTime: e.target.value }))} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>End Time</Label>
                        <Input type="time" value={slot.endTime} onChange={(e) => setSlot((p) => ({ ...p, endTime: e.target.value }))} />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setTtOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddTimetableSlot} disabled={ttSaving}>
                      {ttSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Save
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </CardHeader>
          <CardContent>
            {batch.timetable.length === 0 ? (
              <p className="text-sm text-muted-foreground">No schedule slots added yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {batch.timetable.map((s, i) => (
                  <Badge key={i} variant="secondary" className="px-3 py-1">
                    {s.day}: {s.startTime} – {s.endTime}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Teachers & Students Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-blue-400" /> Teachers ({teachers.length})
            </CardTitle>
            <CardDescription>Faculty assigned to this batch</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {teachers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No teachers enrolled yet.</p>
            ) : (
              teachers.map((t) => (
                <div
                  key={t.enrollmentId}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/40"
                >
                  <div>
                    <p className="font-medium text-sm">{t.user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.user.email} {t.user.designation ? `· ${t.user.designation}` : ''}
                    </p>
                  </div>
                  {myRole === 'OWNER' && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleRemoveMember(t.enrollmentId, t.user.name)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-green-400" /> Students ({students.length})
            </CardTitle>
            <CardDescription>Students enrolled in this batch</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {students.length === 0 ? (
              <p className="text-sm text-muted-foreground">No students enrolled yet.</p>
            ) : (
              students.map((s) => (
                <div
                  key={s.enrollmentId}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/40"
                >
                  <div>
                    <p className="font-medium text-sm">{s.user.name}</p>
                    <p className="text-xs text-muted-foreground">{s.user.email}</p>
                  </div>
                  {myRole === 'OWNER' && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleRemoveMember(s.enrollmentId, s.user.name)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
