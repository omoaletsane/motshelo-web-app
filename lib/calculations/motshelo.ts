export type MonthTransaction = {
  contribution: number;
  savings: number;
  payment: number;
  loan_taken: number;
};

export function calculateBalance(previousBalance: number, contribution: number, savings: number) {
  return Number((previousBalance + contribution + savings).toFixed(2));
}

export function calculateLoanBalance(previousLoanBalance: number, payment: number, loanTaken: number) {
  return Number((previousLoanBalance - payment + loanTaken).toFixed(2));
}

export function calculateDistribution(balanceBroughtForward: number, loanBalance: number) {
  return Number((balanceBroughtForward - loanBalance).toFixed(2));
}

export function calculateCashInHand(previousCashInHand: number, txn: MonthTransaction) {
  return Number(
    (previousCashInHand + txn.contribution + txn.savings + txn.payment - txn.loan_taken).toFixed(2),
  );
}
