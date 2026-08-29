'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { Batch } from '@/types/batch';
import { User } from '@/types/user';
import axiosInstance from '@/lib/axiosInstance';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Square, Users, CheckCircle, XCircle, Loader2, BookOpen } from 'lucide-react';

interface ActiveLecture {
  _id: string; topicTaught: string; startTime: string; batchId: string;
}

interface BatchDetail {
  batch: Batch;
  students: User[];
}

export default function LecturePage() {
  const { user } = useAuthStore();
  const { data: batches, loading: batchesLoading } = useFetch<Batch[]>('/batches');
  const [selectedBatch, setSelectedBatch] = useState('');
  const { data: batchDetail, loading: detailLoading } = useFetch<BatchDetail>(
    selectedBatch ? `/batches/${selectedBatch}` : null
  );

  const [topic, setTopic] = useState('');
  const [activeLecture, setActiveLecture] = useState<ActiveLecture | null>(null);
  const [starting, setStarting] = useState(false);
  const [ending, setEnding] = useState(false);

  // Attendance state
  const [attendance, setAttendance] = useState<Record<string, 'PRESENT' | 'ABSENT'>>({});
  const [paperGiven, setPaperGiven] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const students = batchDetail?.students || [];

  const handleStartLecture = async () => {
    if (!selectedBatch || !topic.trim()) {
      toast.error('Select a batch and enter a topic');
      return;
    }
    setStarting(true);
    try {
      const res = await axiosInstance.post<{ data: ActiveLecture }>('/lectures/start', {
        batchId: selectedBatch, topicTaught: topic,
      });
      setActiveLecture(res.data.data);
      // Initialize attendance to PRESENT for all students
      const initial: Record<string, 'PRESENT' | 'ABSENT'> = {};
      students.forEach(s => { initial[s.id] = 'PRESENT'; });
      setAttendance(initial);
      toast.success('Lecture started!');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to start lecture';
      toast.error(msg);
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAttendance = async () => {
    if (!activeLecture) return;
    setSubmitting(true);
    try {
      const attendanceList = students.map(s => ({
        studentId: s.id,
        status: attendance[s.id] || 'ABSENT',
        paperGiven: paperGiven[s.id] || false,
      }));
      await axiosInstance.post('/attendance/mark', {
        batchId: selectedBatch,
        lectureLogId: activeLecture._id,
        attendanceList,
      });
      toast.success('Attendance saved!');
    } catch {
      toast.error('Failed to save attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEndLecture = async () => {
    if (!activeLecture) return;
    setEnding(true);
    try {
      await axiosInstance.put(`/lectures/${activeLecture._id}/end`, {});
      toast.success('Lecture ended!');
      setActiveLecture(null);
      setTopic('');
    } catch {
      toast.error('Failed to end lecture');
    } finally {
      setEnding(false);
    }
  };

  const elapsed = activeLecture
    ? Math.round((Date.now() - new Date(activeLecture.startTime).getTime()) / 60000)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Lecture Log</h1>
        <p className="text-muted-foreground mt-1">Start a lecture, mark attendance, log topics</p>
      </div>

      {/* Active Lecture Banner */}
      {activeLecture && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            <div>
              <p className="font-semibold text-green-400">Lecture in progress</p>
              <p className="text-sm text-muted-foreground">{activeLecture.topicTaught} · {elapsed} min</p>
            </div>
          </div>
          <Button variant="destructive" size="sm" onClick={handleEndLecture} disabled={ending}>
            {ending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Square className="w-4 h-4 mr-2" />}
            End Lecture
          </Button>
        </div>
      )}

      <Tabs defaultValue="start">
        <TabsList>
          <TabsTrigger value="start" disabled={!!activeLecture}>Start Lecture</TabsTrigger>
          <TabsTrigger value="attendance" disabled={!activeLecture}>Attendance ({students.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="start" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Start New Lecture</CardTitle>
              <CardDescription>Select batch and enter today's topic</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Batch</Label>
                {batchesLoading ? <Skeleton className="h-10" /> : (
                  <Select value={selectedBatch} onValueChange={(v) => v && setSelectedBatch(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a batch..." />
                    </SelectTrigger>
                    <SelectContent>
                      {(batches || []).map(b => (
                        <SelectItem key={b._id} value={b._id}>
                          {b.name} — {b.subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Topic Taught</Label>
                <Input
                  placeholder="e.g., Quadratic Equations — Chapter 4"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <Button onClick={handleStartLecture} disabled={starting || !selectedBatch || !topic} className="w-full">
                {starting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                Start Lecture
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Mark Attendance</CardTitle>
                <CardDescription>{students.length} students in this batch</CardDescription>
              </div>
              <Button size="sm" onClick={handleSubmitAttendance} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Attendance'}
              </Button>
            </CardHeader>
            <CardContent>
              {detailLoading ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-16" />)}
                </div>
              ) : students.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No students in this batch</p>
              ) : (
                <div className="space-y-2">
                  {students.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                          <input type="checkbox"
                            checked={paperGiven[student.id] || false}
                            onChange={(e) => setPaperGiven(p => ({ ...p, [student.id]: e.target.checked }))}
                            className="rounded"
                          />
                          Paper
                        </label>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => setAttendance(p => ({ ...p, [student.id]: 'PRESENT' }))}
                            className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
                              attendance[student.id] === 'PRESENT'
                                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                : 'border-border text-muted-foreground hover:border-green-500/30'
                            }`}
                          >
                            <CheckCircle className="w-3 h-3" /> P
                          </button>
                          <button
                            onClick={() => setAttendance(p => ({ ...p, [student.id]: 'ABSENT' }))}
                            className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
                              attendance[student.id] === 'ABSENT'
                                ? 'bg-red-500/20 text-red-400 border-red-500/30'
                                : 'border-border text-muted-foreground hover:border-red-500/30'
                            }`}
                          >
                            <XCircle className="w-3 h-3" /> A
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
