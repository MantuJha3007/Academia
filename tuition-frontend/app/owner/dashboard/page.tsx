'use client';

import { useState, useEffect } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { ProfitReport } from '@/types/fee';
import { User } from '@/types/user';
import { Batch } from '@/types/batch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Users, BookOpen, DollarSign, BarChart3 } from 'lucide-react';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

interface StatCardConfig {
  title: string;
  value: string;
  icon: React.ElementType;
  bgClass: string;
  textClass: string;
  loading: boolean;
}

function StatCard({ title, value, icon: Icon, bgClass, textClass, loading }: StatCardConfig) {
  if (loading) return <Skeleton className="h-32 rounded-xl" />;
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${bgClass}`}>
            <Icon className={`w-5 h-5 ${textClass}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function OwnerDashboard() {
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year] = useState(String(now.getFullYear()));

  const { data: profit, loading: profitLoading, refetch } = useFetch<ProfitReport>(
    `/fees/profit?year=${year}&month=${month}`
  );
  const { data: users, loading: usersLoading } = useFetch<User[]>('/users');
  const { data: batches, loading: batchesLoading } = useFetch<Batch[]>('/batches');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { refetch(); }, [month]);

  const teachers = (users || []).filter((u) => u.role === 'TEACHER');
  const students = (users || []).filter((u) => u.role === 'STUDENT');

  const chartData = profit ? [
    { name: 'Fees Collected', value: profit.feesCollected, color: '#22c55e' },
    { name: 'Payroll', value: profit.totalPayroll, color: '#f59e0b' },
    { name: 'Net Profit', value: profit.netProfit, color: profit.netProfit >= 0 ? '#3b82f6' : '#ef4444' },
  ] : [];

  const isProfit = !profit || profit.netProfit >= 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Financial overview &amp; key metrics</p>
        </div>
        <Select value={month} onValueChange={(v) => v && setMonth(v)}>
          <SelectTrigger className="w-40">
            <span>{MONTHS[parseInt(month) - 1]}</span>
          </SelectTrigger>
          <SelectContent>
            {MONTHS.map((m, i) => (
              <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Fees Collected"
          value={profitLoading ? '—' : `₹${(profit?.feesCollected || 0).toLocaleString()}`}
          icon={DollarSign}
          bgClass="bg-green-500/10"
          textClass="text-green-500"
          loading={profitLoading}
        />
        <StatCard
          title="Payroll"
          value={profitLoading ? '—' : `₹${(profit?.totalPayroll || 0).toLocaleString()}`}
          icon={BarChart3}
          bgClass="bg-amber-500/10"
          textClass="text-amber-500"
          loading={profitLoading}
        />
        <StatCard
          title="Net Profit"
          value={profitLoading ? '—' : `₹${(profit?.netProfit || 0).toLocaleString()}`}
          icon={isProfit ? TrendingUp : TrendingDown}
          bgClass={isProfit ? 'bg-blue-500/10' : 'bg-red-500/10'}
          textClass={isProfit ? 'text-blue-500' : 'text-red-500'}
          loading={profitLoading}
        />
        <StatCard
          title="Total Students"
          value={usersLoading ? '—' : String(students.length)}
          icon={Users}
          bgClass="bg-purple-500/10"
          textClass="text-purple-500"
          loading={usersLoading}
        />
      </div>

      {/* Charts + Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profit Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Breakdown — {MONTHS[parseInt(month) - 1]} {year}</CardTitle>
            <CardDescription>Fees collected vs payroll vs net profit</CardDescription>
          </CardHeader>
          <CardContent>
            {profitLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
                    formatter={(v: any) => [`₹${Number(v || 0).toLocaleString()}`, '']}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Teacher Payroll Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Teacher Payouts</CardTitle>
            <CardDescription>This month&apos;s payroll breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {profitLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-10" />)}
              </div>
            ) : profit?.teacherBreakdown && profit.teacherBreakdown.length > 0 ? (
              <div className="space-y-3">
                {profit.teacherBreakdown.map((t, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium truncate">{t.teacherName}</p>
                    <Badge variant="outline">₹{t.grossPay.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">No lecture data this month</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl"><Users className="w-5 h-5 text-blue-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Teachers</p>
              <p className="text-2xl font-bold">{usersLoading ? '—' : teachers.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-xl"><Users className="w-5 h-5 text-purple-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Students</p>
              <p className="text-2xl font-bold">{usersLoading ? '—' : students.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 rounded-xl"><BookOpen className="w-5 h-5 text-amber-500" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Active Batches</p>
              <p className="text-2xl font-bold">{batchesLoading ? '—' : (batches || []).length}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
