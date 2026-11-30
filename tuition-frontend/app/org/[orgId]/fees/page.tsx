'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { useFetch } from '@/hooks/useFetch';
import { Fee } from '@/types/fee';
import { OrgMemberUser } from '@/types/user';
import { Batch } from '@/types/batch';
import axiosInstance from '@/lib/axiosInstance';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, CheckCircle, Loader2 } from 'lucide-react';

const STATUS_COLORS = {
  PENDING: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  PAID: 'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function OrgFeesPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params?.orgId || '';

  const { data: students } = useFetch<OrgMemberUser[]>(
    orgId ? `/users?orgId=${orgId}&role=STUDENT` : null
  );
  const { data: batches } = useFetch<Batch[]>(orgId ? `/orgs/${orgId}/batches` : null);
  const [selectedStudent, setSelectedStudent] = useState('');
  const {
    data: fees,
    loading: feesLoading,
    refetch: refetchFees,
  } = useFetch<Fee[]>(
    selectedStudent ? `/fees/student/${selectedStudent}?orgId=${orgId}` : null
  );

  const [genOpen, setGenOpen] = useState(false);
  const [genForm, setGenForm] = useState({
    studentId: '',
    batchId: '',
    paymentType: 'MONTHLY',
    startDate: '',
    durationMonths: '12',
  });
  const [genSaving, setGenSaving] = useState(false);

  const [payOpen, setPayOpen] = useState(false);
  const [payFeeId, setPayFeeId] = useState('');
  const [payMode, setPayMode] = useState('CASH');
  const [paySaving, setPaySaving] = useState(false);

  const handleGenerate = async () => {
    if (!genForm.studentId || !genForm.batchId || !genForm.startDate) {
      toast.error('Please fill all required fields');
      return;
    }
    setGenSaving(true);
    try {
      await axiosInstance.post('/fees/generate', {
        ...genForm,
        durationMonths: Number(genForm.durationMonths),
      });
      toast.success('Fee dues generated!');
      setGenOpen(false);
      if (selectedStudent === genForm.studentId) refetchFees();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
        'Failed';
      toast.error(msg);
    } finally {
      setGenSaving(false);
    }
  };

  const handlePay = async () => {
    setPaySaving(true);
    try {
      await axiosInstance.put(`/fees/pay/${payFeeId}`, { paymentMode: payMode });
      toast.success('Fee marked as paid!');
      setPayOpen(false);
      refetchFees();
    } catch {
      toast.error('Failed to mark fee as paid');
    } finally {
      setPaySaving(false);
    }
  };

  const feesList = fees || [];
  const pending = feesList.filter((f) => f.status === 'PENDING');
  const paid = feesList.filter((f) => f.status === 'PAID');

  const selectedGenStudent = (students || []).find((s) => s._id === genForm.studentId);
  const eligibleBatches = selectedGenStudent
    ? selectedGenStudent.enrollments
        .filter((e) => e.role === 'STUDENT' && e.batch)
        .map((e) => e.batch)
    : batches || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Fees</h1>
          <p className="text-muted-foreground mt-1">Manage fee dues and payments for this organization</p>
        </div>
        <Dialog open={genOpen} onOpenChange={setGenOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Generate Fees
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Generate Fee Dues</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>Student</Label>
                <Select
                  value={genForm.studentId}
                  onValueChange={(v) => v && setGenForm((p) => ({ ...p, studentId: v, batchId: '' }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select student..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(students || []).map((s) => (
                      <SelectItem key={s._id} value={s._id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Batch</Label>
                <Select
                  value={genForm.batchId}
                  onValueChange={(v) => v && setGenForm((p) => ({ ...p, batchId: v }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select batch..." />
                  </SelectTrigger>
                  <SelectContent>
                    {eligibleBatches.map((b) => (
                      <SelectItem key={b._id} value={b._id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Payment Type</Label>
                  <Select
                    value={genForm.paymentType}
                    onValueChange={(v) => v && setGenForm((p) => ({ ...p, paymentType: v }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LUMP_SUM">Lump Sum</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Duration (months)</Label>
                  <Input
                    type="number"
                    value={genForm.durationMonths}
                    onChange={(e) => setGenForm((p) => ({ ...p, durationMonths: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={genForm.startDate}
                  onChange={(e) => setGenForm((p) => ({ ...p, startDate: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setGenOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleGenerate} disabled={genSaving}>
                {genSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Generate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Student Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Label className="whitespace-nowrap">View fees for:</Label>
            <Select value={selectedStudent} onValueChange={(v) => v && setSelectedStudent(v)}>
              <SelectTrigger className="max-w-xs w-full">
                <SelectValue placeholder="Select an enrolled student..." />
              </SelectTrigger>
              <SelectContent>
                {(students || []).map((s) => (
                  <SelectItem key={s._id} value={s._id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {selectedStudent && (
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="paid">Paid ({paid.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            <Card>
              <CardContent className="p-0">
                {feesLoading ? (
                  <Skeleton className="h-48 m-4" />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pending.map((f) => {
                        const batch = typeof f.batchId === 'object' ? f.batchId : null;
                        return (
                          <TableRow key={f._id}>
                            <TableCell className="text-muted-foreground">
                              {f.installmentNumber || '—'}
                            </TableCell>
                            <TableCell className="font-semibold">
                              ₹{f.amount.toLocaleString()}
                            </TableCell>
                            <TableCell>{new Date(f.dueDate).toLocaleDateString('en-IN')}</TableCell>
                            <TableCell>{batch?.name || '—'}</TableCell>
                            <TableCell>
                              <span
                                className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_COLORS[f.status]}`}
                              >
                                {f.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-500 border-green-500/30 hover:bg-green-500/10"
                                onClick={() => {
                                  setPayFeeId(f._id);
                                  setPayOpen(true);
                                }}
                              >
                                <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                                Mark Paid
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {pending.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                            No pending dues 🎉
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="paid" className="mt-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Paid On</TableHead>
                      <TableHead>Mode</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paid.map((f) => (
                      <TableRow key={f._id}>
                        <TableCell className="text-muted-foreground">
                          {f.installmentNumber || '—'}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ₹{f.amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {f.paidOn ? new Date(f.paidOn).toLocaleDateString('en-IN') : '—'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{f.paymentMode || '—'}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {paid.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                          No paid dues
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Mark Paid Dialog */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label>Payment Mode</Label>
            <Select value={payMode} onValueChange={(v) => v && setPayMode(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CASH">Cash</SelectItem>
                <SelectItem value="UPI">UPI</SelectItem>
                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePay} disabled={paySaving} className="bg-green-600 hover:bg-green-700">
              {paySaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirm Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
