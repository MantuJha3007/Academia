import { generateDueDates } from '../utils/dateUtils';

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
export const splitFee = (
  totalFee: number,
  type: SplitType,
  startDate: Date,
  durationMonths: number = 12
): FeeDue[] => {
  switch (type) {
    case 'LUMP_SUM': {
      return [{ amount: totalFee, dueDate: startDate, installmentNumber: 1 }];
    }

    case 'MONTHLY': {
      const baseAmount = Math.floor(totalFee / durationMonths);
      const remainder = totalFee - baseAmount * durationMonths;
      const dates = generateDueDates(startDate, durationMonths, 1);
      return dates.map((dueDate, i) => ({
        amount: i === 0 ? baseAmount + remainder : baseAmount, // put remainder in first
        dueDate,
        installmentNumber: i + 1,
      }));
    }

    case 'QUARTERLY': {
      const quarters = Math.ceil(durationMonths / 3);
      const baseAmount = Math.floor(totalFee / quarters);
      const remainder = totalFee - baseAmount * quarters;
      const dates = generateDueDates(startDate, quarters, 3);
      return dates.map((dueDate, i) => ({
        amount: i === 0 ? baseAmount + remainder : baseAmount,
        dueDate,
        installmentNumber: i + 1,
      }));
    }
  }
};
