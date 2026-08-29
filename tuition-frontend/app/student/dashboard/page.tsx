'use client';

import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, XCircle, FileText, TrendingUp } from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
} from 'recharts';

interface AttendanceReport {
  studentId: string;
  month: number;
  year: number;
  present: number;
  absent: number;
  total: number;
  papersGiven: number;
}

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year] = useState(String(now.getFullYear()));

  const { data: report, loading } = useFetch<AttendanceReport>(
    user ? `/attendance/report/${user.id}?year=${year}&month=${month}` : null
  );

  const attendanceRate = report && report.total > 0
    ? Math.round((report.present / report.total) * 100)
    : 0;

  const pieData = report ? [
    { name: 'Present', value: report.present, color: '#22c55e' },
    { name: 'Absent', value: report.absent, color: '#ef4444' },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground mt-1">Attendance report for {MONTHS[parseInt(month)-1]} {year}</p>
        </div>
        <Select value={month} onValueChange={(v) => v && setMonth(v)}>
          <SelectTrigger className="w-36">
            <span>{MONTHS[parseInt(month) - 1]}</span>
          </SelectTrigger>
          <SelectContent>
            {MONTHS.map((m, i) => (
              <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Days Present', value: report?.present ?? '—', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
          { label: 'Days Absent', value: report?.absent ?? '—', icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: 'Total Classes', value: report?.total ?? '—', icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Papers Given', value: report?.papersGiven ?? '—', icon: FileText, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              {loading ? <Skeleton className="h-14" /> : (
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${s.bg}`}>
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="text-2xl font-bold">{s.value}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance pie */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-48" /> : report?.total === 0 ? (
              <p className="text-center text-muted-foreground py-12">No classes this month</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                    paddingAngle={4} dataKey="value">
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Attendance Rate */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Rate</CardTitle>
            <CardDescription>Your attendance percentage this month</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6 gap-6">
            {loading ? <Skeleton className="h-32 w-32 rounded-full" /> : (
              <>
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                    <circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke={attendanceRate >= 75 ? '#22c55e' : attendanceRate >= 50 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={`${(attendanceRate / 100) * 263.9} 263.9`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold">{attendanceRate}%</span>
                  </div>
                </div>
                <Badge variant="outline" className={
                  attendanceRate >= 75 ? 'border-green-500/30 text-green-400' :
                  attendanceRate >= 50 ? 'border-amber-500/30 text-amber-400' :
                  'border-red-500/30 text-red-400'
                }>
                  {attendanceRate >= 75 ? '✓ Good Standing' : attendanceRate >= 50 ? '⚠ Needs Improvement' : '✗ Low Attendance'}
                </Badge>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
