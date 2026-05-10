export type ValidateTransactionInput = {
  contribution: number;
  savings: number;
  payment: number;
  loanTaken: number;
  previousBalance: number;
  previousLoanBalance: number;
  monthId: number;
};

export type ValidateTransactionResult = {
  valid: boolean;
  errors: string[];
  nextBalance: number;
  nextLoanBalance: number;
};

export function validateTransaction({
  contribution,
  savings,
  payment,
  loanTaken,
  previousBalance,
  previousLoanBalance,
  monthId,
}: ValidateTransactionInput): ValidateTransactionResult {
  const errors: string[] = [];

  const safeContribution = Number(contribution ?? 0);
  const safeSavings = Number(savings ?? 0);
  const safePayment = Number(payment ?? 0);
  const safeLoanTaken = Number(loanTaken ?? 0);
  const safePreviousBalance = Number(previousBalance ?? 0);
  const safePreviousLoanBalance = Number(previousLoanBalance ?? 0);

  if (safeContribution < 0) {
    errors.push('Contribution cannot be negative.');
  }

  if (safeSavings < 0) {
    errors.push('Savings cannot be negative.');
  }

  if (safePayment < 0) {
    errors.push('Payment cannot be negative.');
  }

  if (safeLoanTaken < 0) {
    errors.push('Loan taken cannot be negative.');
  }

  if (monthId === 1 && safePayment > 0) {
    errors.push('January cannot have a payment because there is no previous loan balance.');
  }

  if (monthId > 1 && safePayment > safePreviousLoanBalance) {
    errors.push('Payment cannot exceed the previous loan balance.');
  }

  const nextBalance = safePreviousBalance + safeContribution + safeSavings;
  const nextLoanBalance = safePreviousLoanBalance - safePayment + safeLoanTaken;

  if (nextLoanBalance < 0) {
    errors.push('Loan balance cannot be negative.');
  }

  return {
    valid: errors.length === 0,
    errors,
    nextBalance,
    nextLoanBalance,
  };
}