'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useFetch } from '@/hooks/useFetch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Clock, DollarSign } from 'lucide-react';

interface PayrollEntry {
  teacherId: string;
  teacherName: string;
  hourlyRate: number;
  totalMinutes: number;
  totalHours: number;
  grossPay: number;
  month: number;
  year: number;
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function OrgPayrollPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year] = useState(String(now.getFullYear()));

  const { data: payrolls, loading } = useFetch<PayrollEntry[]>(
    orgId ? `/payroll?orgId=${orgId}&year=${year}&month=${month}` : null
  );

  const list = payrolls || [];
  const total = list.reduce((sum, p) => sum + p.grossPay, 0);
  const maxPay = list.length ? Math.max(...list.map((p) => p.grossPay), 1) : 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payroll</h1>
          <p className="text-muted-foreground mt-1">
            Auto-generated from logged lecture hours in this organization
          </p>
        </div>
        <Select value={month} onValueChange={(v) => v && setMonth(v)}>
          <SelectTrigger className="w-36">
            <span>
              {MONTHS[parseInt(month, 10) - 1]} {year}
            </span>
          </SelectTrigger>
          <SelectContent>
            {MONTHS.map((m, i) => (
              <SelectItem key={i} value={String(i + 1)}>
                {m} {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-gradient-to-r from-primary/10 to-blue-500/10 border-primary/20">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="p-4 bg-primary/15 rounded-2xl">
            <DollarSign className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              Total Payroll — {MONTHS[parseInt(month, 10) - 1]} {year}
            </p>
            <p className="text-4xl font-bold">₹{total.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground mt-1">{list.length} teacher(s)</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Teacher Breakdown</CardTitle>
          <CardDescription>Hours logged × hourly rate = gross pay</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Hours Logged</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Gross Pay</TableHead>
                  <TableHead>Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((p) => (
                  <TableRow key={p.teacherId}>
                    <TableCell>
                      <p className="font-medium">{p.teacherName}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>{p.totalHours}h</span>
                        <span className="text-muted-foreground">({p.totalMinutes}m)</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">₹{p.hourlyRate}/hr</Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-green-400">
                      ₹{p.grossPay.toLocaleString()}
                    </TableCell>
                    <TableCell className="w-32">
                      <Progress value={(p.grossPay / maxPay) * 100} className="h-2" />
                    </TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      No teachers or lectures logged this month
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
