'use client';

import { useFetch } from '@/hooks/useFetch';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { BookOpen, Clock, Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface LeaveItem {
  _id: string; date: string; reason: string; status: string;
}
interface LectureItem {
  _id: string; topicTaught: string; startTime: string; endTime?: string;
  durationMinutes?: number;
  batchId: { name: string; subject: string };
}

const LEAVE_COLORS: Record<string, string> = {
  PENDING: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  APPROVED: 'bg-green-500/20 text-green-400 border-green-500/30',
  REJECTED: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function TeacherDashboard() {
  const { user } = useAuthStore();
  const { data: leaves, loading: leavesLoading } = useFetch<LeaveItem[]>('/leave/my');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {user?.name} 👋</h1>
        <p className="text-muted-foreground mt-1">{user?.designation || 'Teacher'}</p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href='/teacher/lecture'}>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl"><BookOpen className="w-6 h-6 text-blue-500" /></div>
            <div>
              <p className="font-semibold">Log Lecture</p>
              <p className="text-xs text-muted-foreground mt-0.5">Start or end a lecture</p>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href='/teacher/leave'}>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 rounded-xl"><Calendar className="w-6 h-6 text-amber-500" /></div>
            <div>
              <p className="font-semibold">Apply Leave</p>
              <p className="text-xs text-muted-foreground mt-0.5">Request a day off</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent leaves */}
      <Card>
        <CardHeader>
          <CardTitle>My Leave Requests</CardTitle>
          <CardDescription>Recent leave applications and their status</CardDescription>
        </CardHeader>
        <CardContent>
          {leavesLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : (leaves || []).length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No leave requests yet</p>
          ) : (
            <div className="space-y-3">
              {(leaves || []).slice(0, 5).map((leave) => (
                <div key={leave._id} className="flex items-start justify-between p-3 bg-muted/40 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{new Date(leave.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{leave.reason}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border font-medium whitespace-nowrap ${LEAVE_COLORS[leave.status]}`}>
                    {leave.status === 'PENDING' ? <AlertCircle className="w-3 h-3 inline mr-1" /> :
                     leave.status === 'APPROVED' ? <CheckCircle className="w-3 h-3 inline mr-1" /> :
                     <XCircle className="w-3 h-3 inline mr-1" />}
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
