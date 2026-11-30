export type FeeStatus = 'PENDING' | 'PAID';
export type PaymentMode = 'CASH' | 'UPI' | 'BANK_TRANSFER';

export interface Fee {
  _id: string;
  studentId: string;
  batchId: {
    _id: string;
    name: string;
    standard: string;
    subject: string;
    organizationId?: { _id: string; name: string } | string;
  } | string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
  paymentMode?: PaymentMode;
  paidOn?: string;
  installmentNumber?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProfitReport {
  year: number;
  month: number;
  feesCollected: number;
  totalPayroll: number;
  netProfit: number;
  teacherBreakdown: Array<{
    teacherId: string;
    teacherName: string;
    grossPay: number;
  }>;
}
