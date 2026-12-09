type SplitType = 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';
export interface FeeDue {
    amount: number;
    dueDate: Date;
    installmentNumber: number;
}
/**
 * Splits a total course fee into installment dues based on the payment type.
 * - LUMP_SUM: Single payment due immediately
 * - MONTHLY: Spread across the course duration in months
 * - QUARTERLY: Split into quarters
 */
export declare const splitFee: (totalFee: number, type: SplitType, startDate: Date, durationMonths?: number) => FeeDue[];
export {};
//# sourceMappingURL=feeSplitService.d.ts.map