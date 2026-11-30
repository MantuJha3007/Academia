'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { BatchDetailResponse } from '@/types/batch';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Square, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface ActiveLecture {
  _id: string;
  topicTaught: string;
  startTime: string;
  batchId: string;
}

export default function BatchLecturesPage() {
  const params = useParams<{ batchId: string }>();
  const batchId = params?.batchId || '';

  const { data: detail, loading: detailLoading } = useFetch<BatchDetailResponse>(
    batchId ? `/batches/${batchId}` : null
  );

  const [topic, setTopic] = useState('');
  const [activeLecture, setActiveLecture] = useState<ActiveLecture | null>(null);
  const [starting, setStarting] = useState(false);
  const [ending, setEnding] = useState(false);

  const [attendance, setAttendance] = useState<Record<string, 'PRESENT' | 'ABSENT'>>({});
  const [paperGiven, setPaperGiven] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const students = detail?.students || [];

  useEffect(() => {
    if (!activeLecture) {
      setElapsed(0);
      return;
    }
    const update = () => {
      setElapsed(Math.round((Date.now() - new Date(activeLecture.startTime).getTime()) / 60000));
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, [activeLecture]);

  const handleStartLecture = async () => {
    if (!batchId || !topic.trim()) {
      toast.error('Enter today’s topic first');
      return;
    }
    setStarting(true);
    try {
      const res = await axiosInstance.post<{ data: ActiveLecture }>('/lectures/start', {
        batchId,
        topicTaught: topic.trim(),
      });
      setActiveLecture(res.data.data);
      const initial: Record<string, 'PRESENT' | 'ABSENT'> = {};
      students.forEach((s) => {
        initial[s.user._id] = 'PRESENT';
      });
      setAttendance(initial);
      toast.success('Lecture started!');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to start lecture';
      toast.error(msg);
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAttendance = async () => {
    if (!activeLecture) return;
    if (students.length === 0) {
      toast.error('No students enrolled in this batch');
      return;
    }
    setSubmitting(true);
    try {
      const attendanceList = students.map((s) => ({
        studentId: s.user._id,
        status: attendance[s.user._id] || 'ABSENT',
        paperGiven: paperGiven[s.user._id] || false,
      }));
      await axiosInstance.post('/attendance/mark', {
        batchId,
        lectureLogId: activeLecture._id,
        attendanceList,
      });
      toast.success('Attendance saved!');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed to save attendance';
      toast.error(msg);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Lectures &amp; Attendance</h1>
        <p className="text-muted-foreground mt-1">
          {detail?.batch.name || 'Batch'} · Start a lecture, mark attendance, and log topics
        </p>
      </div>

      {activeLecture && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            <div>
              <p className="font-semibold text-green-400">Lecture in progress</p>
              <p className="text-sm text-muted-foreground">
                {activeLecture.topicTaught} · {elapsed} min
              </p>
            </div>
          </div>
          <Button variant="destructive" size="sm" onClick={handleEndLecture} disabled={ending}>
            {ending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Square className="w-4 h-4 mr-2" /> End Lecture
              </>
            )}
          </Button>
        </div>
      )}

      <Tabs defaultValue="start">
        <TabsList>
          <TabsTrigger value="start" disabled={Boolean(activeLecture)}>
            Start Lecture
          </TabsTrigger>
          <TabsTrigger value="attendance" disabled={!activeLecture}>
            Attendance ({students.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="start" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Start New Lecture</CardTitle>
              <CardDescription>Enter today&apos;s topic for {detail?.batch.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Topic Taught</Label>
                <Input
                  placeholder="e.g., Quadratic Equations — Chapter 4"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <Button
                onClick={handleStartLecture}
                disabled={starting || !topic.trim()}
                className="w-full"
              >
                {starting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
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
                <CardDescription>{students.length} enrolled student(s)</CardDescription>
              </div>
              <Button size="sm" onClick={handleSubmitAttendance} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Attendance'}
              </Button>
            </CardHeader>
            <CardContent>
              {detailLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
                </div>
              ) : students.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No students in this batch</p>
              ) : (
                <div className="space-y-2">
                  {students.map((entry) => {
                    const student = entry.user;
                    return (
                      <div
                        key={student._id}
                        className="flex items-center justify-between p-3 bg-muted/40 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-sm">{student.name}</p>
                          <p className="text-xs text-muted-foreground">{student.email}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={paperGiven[student._id] || false}
                              onChange={(e) =>
                                setPaperGiven((p) => ({
                                  ...p,
                                  [student._id]: e.target.checked,
                                }))
                              }
                              className="rounded"
                            />
                            Paper
                          </label>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setAttendance((p) => ({ ...p, [student._id]: 'PRESENT' }))
                              }
                              className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
                                attendance[student._id] === 'PRESENT'
                                  ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                  : 'border-border text-muted-foreground hover:border-green-500/30'
                              }`}
                            >
                              <CheckCircle className="w-3 h-3" /> P
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAttendance((p) => ({ ...p, [student._id]: 'ABSENT' }))
                              }
                              className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
                                attendance[student._id] === 'ABSENT'
                                  ? 'bg-red-500/20 text-red-400 border-red-500/30'
                                  : 'border-border text-muted-foreground hover:border-red-500/30'
                              }`}
                            >
                              <XCircle className="w-3 h-3" /> A
                            </button>
                          </div>
                        </div>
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
