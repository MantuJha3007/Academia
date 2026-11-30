'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import axiosInstance from '@/lib/axiosInstance';
import { ProfitReport } from '@/types/fee';
import { EnrollmentRequest, Organization, PopulatedBatchSummary } from '@/types/user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  TrendingUp, TrendingDown, Users, BookOpen, DollarSign, BarChart3,
  UserCheck, CheckCircle, XCircle, Loader2, ArrowRight,
} from 'lucide-react';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

interface DashboardData {
  organization: Organization;
  stats: {
    totalBatches: number;
    totalTeachers: number;
    totalStudents: number;
    pendingRequestsCount: number;
    pendingLeavesCount: number;
    pendingFeesTotal: number;
    pendingFeesCount: number;
  };
  monthlyProfit: ProfitReport;
}

function StatCard({
  title,
  value,
  icon: Icon,
  bgClass,
  textClass,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  bgClass: string;
  textClass: string;
  loading: boolean;
}) {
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

export default function OrgDashboardPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year] = useState(String(now.getFullYear()));
  const [actionId, setActionId] = useState<string | null>(null);

  const { data: dashboard, loading: dashLoading, refetch: refetchDash } = useFetch<DashboardData>(
    orgId ? `/orgs/${orgId}/dashboard` : null
  );
  const { data: profit, loading: profitLoading } = useFetch<ProfitReport>(
    orgId ? `/fees/profit?orgId=${orgId}&year=${year}&month=${month}` : null
  );
  const {
    data: pendingRequests,
    loading: reqLoading,
    refetch: refetchRequests,
  } = useFetch<EnrollmentRequest[]>(orgId ? `/orgs/${orgId}/requests?status=PENDING` : null);

  const handleRequestAction = async (requestId: string, approve: boolean) => {
    setActionId(requestId);
    try {
      await axiosInstance.put(
        `/enroll/requests/${requestId}/${approve ? 'approve' : 'reject'}`,
        {}
      );
      toast.success(approve ? 'Enrollment approved!' : 'Request rejected');
      refetchRequests();
      refetchDash();
    } catch {
      toast.error('Failed to process enrollment request');
    } finally {
      setActionId(null);
    }
  };

  const chartData = profit
    ? [
        { name: 'Fees Collected', value: profit.feesCollected, color: '#22c55e' },
        { name: 'Payroll', value: profit.totalPayroll, color: '#f59e0b' },
        {
          name: 'Net Profit',
          value: profit.netProfit,
          color: profit.netProfit >= 0 ? '#3b82f6' : '#ef4444',
        },
      ]
    : [];

  const isProfit = !profit || profit.netProfit >= 0;
  const reqList = pendingRequests || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{dashboard?.organization?.name || 'Dashboard'}</h1>
          <p className="text-muted-foreground mt-1">
            Financial overview, join approvals &amp; organization metrics
          </p>
        </div>
        <Select value={month} onValueChange={(v) => v && setMonth(v)}>
          <SelectTrigger className="w-40">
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
          title="Active Students"
          value={dashLoading ? '—' : String(dashboard?.stats?.totalStudents ?? 0)}
          icon={Users}
          bgClass="bg-purple-500/10"
          textClass="text-purple-500"
          loading={dashLoading}
        />
      </div>

      {/* Pending Join Requests Queue */}
      <Card className={reqList.length > 0 ? 'border-amber-500/30' : ''}>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-400" />
              Pending Join Requests ({reqList.length})
            </CardTitle>
            <CardDescription>
              Approve or reject teachers and students requesting access via invite codes
            </CardDescription>
          </div>
          <Link href={`/org/${orgId}/requests`}>
            <Button variant="ghost" size="sm" className="text-xs">
              View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {reqLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : reqList.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No pending enrollment requests right now.
            </p>
          ) : (
            <div className="space-y-3">
              {reqList.slice(0, 5).map((req) => {
                const reqUser = typeof req.userId === 'object' ? req.userId : null;
                const reqBatch = typeof req.batchId === 'object' ? (req.batchId as PopulatedBatchSummary) : null;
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
                        {reqUser?.email} · Wants to join{' '}
                        <strong className="text-foreground">{reqBatch?.name || 'Batch'}</strong>
                      </p>
                      {req.message && (
                        <p className="text-xs text-muted-foreground italic mt-1">
                          &ldquo;{req.message}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-400 border-red-500/30 hover:bg-red-500/10"
                        disabled={actionId === req._id}
                        onClick={() => handleRequestAction(req._id, false)}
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
                        onClick={() => handleRequestAction(req._id, true)}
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
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts + Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              Monthly Breakdown — {MONTHS[parseInt(month, 10) - 1]} {year}
            </CardTitle>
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
                  <YAxis
                    tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(v) => `₹${(Number(v) / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 8,
                    }}
                    formatter={(v) => [`₹${Number(v || 0).toLocaleString()}`, '']}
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

        <Card>
          <CardHeader>
            <CardTitle>Teacher Payouts</CardTitle>
            <CardDescription>This month&apos;s payroll breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {profitLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}
              </div>
            ) : profit?.teacherBreakdown && profit.teacherBreakdown.length > 0 ? (
              <div className="space-y-3">
                {profit.teacherBreakdown.map((t) => (
                  <div
                    key={t.teacherId}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <p className="text-sm font-medium truncate">{t.teacherName}</p>
                    <Badge variant="outline">₹{t.grossPay.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                No lecture data this month
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Enrolled Teachers</p>
              <p className="text-2xl font-bold">
                {dashLoading ? '—' : dashboard?.stats?.totalTeachers ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-xl">
              <Users className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Enrolled Students</p>
              <p className="text-2xl font-bold">
                {dashLoading ? '—' : dashboard?.stats?.totalStudents ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 rounded-xl">
              <BookOpen className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Batches</p>
              <p className="text-2xl font-bold">
                {dashLoading ? '—' : dashboard?.stats?.totalBatches ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
