'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useFetch } from '@/hooks/useFetch';
import { useAuthStore } from '@/store/authStore';
import { Fee } from '@/types/fee';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import {
  DollarSign, Calendar, CreditCard, CheckCircle, XCircle, FileText, TrendingUp,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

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

const PAYMENT_MODE_ICONS: Record<string, string> = {
  CASH: '💵',
  UPI: '📱',
  BANK_TRANSFER: '🏦',
};

export default function BatchStudentFeesAndAttendancePage() {
  const params = useParams<{ batchId: string }>();
  const batchId = params?.batchId || '';
  const { user } = useAuthStore();

  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year] = useState(String(now.getFullYear()));

  const { data: report, loading: reportLoading } = useFetch<AttendanceReport>(
    user && batchId
      ? `/attendance/report/${user.id}?batchId=${batchId}&year=${year}&month=${month}`
      : null
  );

  const { data: fees, loading: feesLoading } = useFetch<Fee[]>(
    user && batchId ? `/fees/student/${user.id}?batchId=${batchId}` : null
  );

  const attendanceRate =
    report && report.total > 0 ? Math.round((report.present / report.total) * 100) : 0;

  const pieData = report
    ? [
        { name: 'Present', value: report.present, color: '#22c55e' },
        { name: 'Absent', value: report.absent, color: '#ef4444' },
      ]
    : [];

  const feesList = fees || [];
  const pending = feesList.filter((f) => f.status === 'PENDING');
  const paid = feesList.filter((f) => f.status === 'PAID');
  const totalPaid = paid.reduce((sum, f) => sum + f.amount, 0);
  const totalPending = pending.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-8">
      {/* Attendance Section */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">Attendance &amp; Fees</h1>
            <p className="text-muted-foreground mt-1">
              Attendance for {MONTHS[parseInt(month, 10) - 1]} {year} &amp; fee installment history
            </p>
          </div>
          <Select value={month} onValueChange={(v) => v && setMonth(v)}>
            <SelectTrigger className="w-36">
              <span>{MONTHS[parseInt(month, 10) - 1]}</span>
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, i) => (
                <SelectItem key={i} value={String(i + 1)}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Days Present', value: report?.present ?? '—', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
            { label: 'Days Absent', value: report?.absent ?? '—', icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
            { label: 'Total Classes', value: report?.total ?? '—', icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Papers Given', value: report?.papersGiven ?? '—', icon: FileText, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-5">
                {reportLoading ? (
                  <Skeleton className="h-14" />
                ) : (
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
          <Card>
            <CardHeader>
              <CardTitle>Attendance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              {reportLoading ? (
                <Skeleton className="h-48" />
              ) : !report || report.total === 0 ? (
                <p className="text-center text-muted-foreground py-12">No classes logged this month</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attendance Rate</CardTitle>
              <CardDescription>Your percentage for this batch</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-6 gap-4">
              {reportLoading ? (
                <Skeleton className="h-32 w-32 rounded-full" />
              ) : (
                <>
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke={
                          attendanceRate >= 75
                            ? '#22c55e'
                            : attendanceRate >= 50
                            ? '#f59e0b'
                            : '#ef4444'
                        }
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${(attendanceRate / 100) * 263.9} 263.9`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-3xl font-bold">{attendanceRate}%</span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      attendanceRate >= 75
                        ? 'border-green-500/30 text-green-400'
                        : attendanceRate >= 50
                        ? 'border-amber-500/30 text-amber-400'
                        : 'border-red-500/30 text-red-400'
                    }
                  >
                    {attendanceRate >= 75
                      ? '✓ Good Standing'
                      : attendanceRate >= 50
                      ? '⚠ Needs Improvement'
                      : '✗ Low Attendance'}
                  </Badge>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Fees Section */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">My Batch Fees</h2>

        <div className="grid grid-cols-2 gap-4">
          <Card className="border-green-500/20 bg-green-500/5">
            <CardContent className="p-5 flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-xs text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold text-green-400">₹{totalPaid.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-5 flex items-center gap-3">
              <Calendar className="w-8 h-8 text-amber-500" />
              <div>
                <p className="text-xs text-muted-foreground">Total Pending</p>
                <p className="text-2xl font-bold text-amber-400">₹{totalPending.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="paid">Paid ({paid.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            {feesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
              </div>
            ) : pending.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  🎉 No pending dues — you&apos;re all clear!
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {pending.map((f) => {
                  const isOverdue = new Date(f.dueDate) < new Date();
                  return (
                    <Card key={f._id} className={isOverdue ? 'border-red-500/30' : ''}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">₹{f.amount.toLocaleString()}</p>
                            {f.installmentNumber && (
                              <span className="text-xs text-muted-foreground">
                                Installment #{f.installmentNumber}
                              </span>
                            )}
                            {isOverdue && (
                              <Badge variant="destructive" className="text-xs">
                                Overdue
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            Due:{' '}
                            {new Date(f.dueDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="bg-amber-500/20 text-amber-400 border-amber-500/30"
                        >
                          PENDING
                        </Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="paid" className="mt-4">
            {feesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
              </div>
            ) : paid.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No paid dues yet
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {paid.map((f) => (
                  <Card key={f._id} className="border-green-500/20">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">₹{f.amount.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">
                          Paid: {f.paidOn ? new Date(f.paidOn).toLocaleDateString('en-IN') : '—'}
                        </p>
                        {f.paymentMode && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                            <CreditCard className="w-3 h-3" />
                            {PAYMENT_MODE_ICONS[f.paymentMode]}{' '}
                            {f.paymentMode.replace('_', ' ')}
                          </p>
                        )}
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-green-500/20 text-green-400 border-green-500/30"
                      >
                        PAID
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
