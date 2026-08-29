'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { Batch } from '@/types/batch';
import { User } from '@/types/user';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BookOpen, Plus, Clock, DollarSign } from 'lucide-react';

export default function BatchesPage() {
  const { data: batches, loading, refetch } = useFetch<Batch[]>('/batches');
  const { data: teachers } = useFetch<User[]>('/users?role=TEACHER');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', standard: '', subject: '', teacherId: '', totalCourseFee: '',
  });

  const handleCreate = async () => {
    if (!form.name || !form.standard || !form.subject || !form.totalCourseFee) {
      toast.error('All fields are required');
      return;
    }
    setSaving(true);
    try {
      await axiosInstance.post('/batches/create', {
        ...form,
        totalCourseFee: Number(form.totalCourseFee),
        teacherId: form.teacherId || undefined,
      });
      toast.success('Batch created!');
      setOpen(false);
      setForm({ name: '', standard: '', subject: '', teacherId: '', totalCourseFee: '' });
      refetch();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to create batch';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Batches</h1>
          <p className="text-muted-foreground mt-1">Manage your academic batches and timetables</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />New Batch</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create Batch</DialogTitle>
              <DialogDescription>Set up a new academic batch</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Batch Name</Label>
                <Input placeholder="Science Morning Batch" value={form.name}
                  onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Standard / Class</Label>
                  <Input placeholder="Class 12" value={form.standard}
                    onChange={(e) => setForm(p => ({ ...p, standard: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Subject</Label>
                  <Input placeholder="Mathematics" value={form.subject}
                    onChange={(e) => setForm(p => ({ ...p, subject: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Assign Teacher</Label>
                <Select value={form.teacherId} onValueChange={(v) => v && setForm(p => ({ ...p, teacherId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select teacher..." /></SelectTrigger>
                  <SelectContent>
                    {(teachers || []).map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.name} — {t.designation}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Total Course Fee (₹)</Label>
                <Input type="number" placeholder="24000" value={form.totalCourseFee}
                  onChange={(e) => setForm(p => ({ ...p, totalCourseFee: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={saving}>
                {saving ? 'Creating...' : 'Create Batch'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-48" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(batches || []).map((batch) => {
            const teacher = typeof batch.teacherId === 'object' ? batch.teacherId : null;
            return (
              <Card key={batch._id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{batch.name}</CardTitle>
                      <CardDescription>{batch.standard} · {batch.subject}</CardDescription>
                    </div>
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <span className="text-muted-foreground">Course Fee:</span>
                    <span className="font-semibold">₹{batch.totalCourseFee.toLocaleString()}</span>
                  </div>
                  {teacher && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Teacher:</span>
                      <Badge variant="outline">{teacher.name}</Badge>
                    </div>
                  )}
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
                </CardContent>
              </Card>
            );
          })}
          {(batches || []).length === 0 && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">
              No batches yet. Create your first batch!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
