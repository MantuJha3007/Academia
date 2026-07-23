'use client';

import { useFetch } from '@/hooks/useFetch';
import { useAuthStore } from '@/store/authStore';
import { Fee } from '@/types/fee';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, Calendar, CreditCard } from 'lucide-react';

const PAYMENT_MODE_ICONS: Record<string, string> = {
  CASH: '💵', UPI: '📱', BANK_TRANSFER: '🏦',
};

export default function StudentFeesPage() {
  const { user } = useAuthStore();
  const { data: fees, loading } = useFetch<Fee[]>(
    user ? `/fees/student/${user.id}` : null
  );

  const feesList = fees || [];
  const pending = feesList.filter(f => f.status === 'PENDING');
  const paid = feesList.filter(f => f.status === 'PAID');
  const totalPaid = paid.reduce((sum, f) => sum + f.amount, 0);
  const totalPending = pending.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Fees</h1>
        <p className="text-muted-foreground mt-1">Track your fee dues and payment history</p>
      </div>

      {/* Summary */}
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
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}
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
                const batch = typeof f.batchId === 'object' ? f.batchId : null;
                const isOverdue = new Date(f.dueDate) < new Date();
                return (
                  <Card key={f._id} className={isOverdue ? 'border-red-500/30' : ''}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">₹{f.amount.toLocaleString()}</p>
                          {f.installmentNumber && (
                            <span className="text-xs text-muted-foreground">Installment #{f.installmentNumber}</span>
                          )}
                          {isOverdue && <Badge variant="destructive" className="text-xs">Overdue</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Due: {new Date(f.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                        {batch && <p className="text-xs text-muted-foreground">{batch.name}</p>}
                      </div>
                      <Badge variant="outline" className="bg-amber-500/20 text-amber-400 border-amber-500/30">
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
          {loading ? (
            <div className="space-y-3">
              {[1,2].map(i => <Skeleton key={i} className="h-20" />)}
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
                          {PAYMENT_MODE_ICONS[f.paymentMode]} {f.paymentMode.replace('_', ' ')}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/30">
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
  );
}
