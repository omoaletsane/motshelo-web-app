'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Member = {
  id: number;
  member_no: number;
  full_name: string;
};

type ExistingTransaction = {
  id: number;
  member_id: number;
  txn_year: number;
  month_id: number;
  contribution: number;
  savings: number;
  payment: number;
  loan_taken: number;
};

const monthOptions = [
  { id: 1, name: 'January' },
  { id: 2, name: 'February' },
  { id: 3, name: 'March' },
  { id: 4, name: 'April' },
  { id: 5, name: 'May' },
  { id: 6, name: 'June' },
  { id: 7, name: 'July' },
  { id: 8, name: 'August' },
  { id: 9, name: 'September' },
  { id: 10, name: 'October' },
  { id: 11, name: 'November' },
  { id: 12, name: 'December' },
];

function money(value: number) {
  return new Intl.NumberFormat('en-BW', {
    style: 'currency',
    currency: 'BWP',
    minimumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

export function TransactionForm({ members }: { members: Member[] }) {
  const router = useRouter();

  const [form, setForm] = useState({
    member_id: members[0]?.id ?? 0,
    txn_year: new Date().getFullYear(),
    month_id: 1,
    contribution: 500,
    savings: 0,
    payment: 0,
    loan_taken: 0,
  });

  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [existingTransaction, setExistingTransaction] = useState<ExistingTransaction | null>(null);

  const [eligibility, setEligibility] = useState<null | {
    cash_in_hand: number;
    max_loan_allowed: number;
    borrower_slots_left: number | null;
    first_round_status: string;
  }>(null);

  // Load existing transaction when member/year/month changes
  useEffect(() => {
    async function loadExistingTransaction() {
      if (!form.member_id || !form.txn_year || !form.month_id) return;

      setLoadingExisting(true);
      setMessage('');

      try {
        const res = await fetch(
          `/api/transactions/by-period?member_id=${form.member_id}&txn_year=${form.txn_year}&month_id=${form.month_id}`
        );

        const data = await res.json();

        if (!res.ok) {
          setExistingTransaction(null);
          setLoadingExisting(false);
          return;
        }

        if (data.exists && data.transaction) {
          const tx = data.transaction as ExistingTransaction;
          setExistingTransaction(tx);
          setForm((s) => ({
            ...s,
            contribution: Number(tx.contribution ?? 500),
            savings: Number(tx.savings ?? 0),
            payment: Number(tx.payment ?? 0),
            loan_taken: Number(tx.loan_taken ?? 0),
          }));
        } else {
          setExistingTransaction(null);
          setForm((s) => ({
            ...s,
            contribution: 500,
            savings: 0,
            payment: 0,
            loan_taken: 0,
          }));
        }
      } catch {
        setExistingTransaction(null);
      } finally {
        setLoadingExisting(false);
      }
    }

    loadExistingTransaction();
  }, [form.member_id, form.txn_year, form.month_id]);

  // Load eligibility info
  useEffect(() => {
    async function loadEligibility() {
      if (!form.member_id || !form.txn_year || !form.month_id) return;

      try {
        const res = await fetch(
          `/api/transactions/eligibility?member_id=${form.member_id}&txn_year=${form.txn_year}&month_id=${form.month_id}`
        );
        const data = await res.json();

        if (res.ok) {
          setEligibility(data);
        } else {
          setEligibility(null);
        }
      } catch {
        setEligibility(null);
      }
    }

    loadEligibility();
  }, [form.member_id, form.txn_year, form.month_id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const text = await res.text();
      let data: any;

      try {
        data = JSON.parse(text);
      } catch {
        setMessage('Server returned a non-JSON response. Check the Next.js terminal for the real error.');
        setSaving(false);
        return;
      }

      if (!res.ok) {
        if (data.errors?.length) {
          setMessage(data.errors.join(' '));
        } else {
          setMessage(data.message ?? 'Failed to save transaction.');
        }
        setSaving(false);
        return;
      }

      const preview = data.preview
        ? ` Balance: ${money(data.preview.balance)} | Loan Balance: ${money(data.preview.loan_balance)} | Cash in Hand: ${money(data.preview.resulting_cash_in_hand)}`
        : '';

      setMessage((data.message ?? 'Transaction saved successfully.') + preview);

      // reload current row state
      const refreshRes = await fetch(
        `/api/transactions/by-period?member_id=${form.member_id}&txn_year=${form.txn_year}&month_id=${form.month_id}`
      );
      const refreshData = await refreshRes.json();

      if (refreshRes.ok && refreshData.exists && refreshData.transaction) {
        const tx = refreshData.transaction as ExistingTransaction;
        setExistingTransaction(tx);
        setForm((s) => ({
          ...s,
          contribution: Number(tx.contribution ?? 500),
          savings: Number(tx.savings ?? 0),
          payment: Number(tx.payment ?? 0),
          loan_taken: Number(tx.loan_taken ?? 0),
        }));
      }

      router.refresh();
    } catch (error) {
      setMessage(`Unexpected error: ${String(error)}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Post Monthly Transaction</h2>
        <div className="text-sm text-slate-500">
          {loadingExisting
            ? 'Loading existing transaction...'
            : existingTransaction
            ? 'Existing transaction loaded'
            : 'New transaction'}
        </div>
      </div>

      {eligibility ? (
        <div className="grid gap-3 rounded-xl border bg-slate-50 p-4 md:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Group Cash in Hand</p>
            <p className="text-lg font-semibold">{money(eligibility.cash_in_hand)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Maximum Loan Allowed Now</p>
            <p className="text-lg font-semibold">{money(eligibility.max_loan_allowed)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Borrower Slots Left</p>
            <p className="text-lg font-semibold">
              {eligibility.borrower_slots_left === null ? '—' : eligibility.borrower_slots_left}
            </p>
          </div>
          <div className="md:col-span-3">
            <p className="text-sm text-slate-600">{eligibility.first_round_status}</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-4">
        <select
          className="rounded-lg border px-3 py-2"
          value={form.member_id}
          onChange={(e) => setForm((s) => ({ ...s, member_id: Number(e.target.value) }))}
          required
        >
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.member_no} - {member.full_name}
            </option>
          ))}
        </select>

        <input
          className="rounded-lg border px-3 py-2"
          type="number"
          value={form.txn_year}
          onChange={(e) => setForm((s) => ({ ...s, txn_year: Number(e.target.value) }))}
          required
        />

        <select
          className="rounded-lg border px-3 py-2"
          value={form.month_id}
          onChange={(e) => setForm((s) => ({ ...s, month_id: Number(e.target.value) }))}
          required
        >
          {monthOptions.map((month) => (
            <option key={month.id} value={month.id}>
              {month.name}
            </option>
          ))}
        </select>

        <input
          className="rounded-lg border px-3 py-2"
          type="number"
          step="0.01"
          min="0"
          placeholder="Contribution"
          value={form.contribution}
          onChange={(e) =>
            setForm((s) => ({ ...s, contribution: Number(e.target.value) }))
          }
        />

        <input
          className="rounded-lg border px-3 py-2"
          type="number"
          step="0.01"
          min="0"
          placeholder="Savings"
          value={form.savings}
          onChange={(e) => setForm((s) => ({ ...s, savings: Number(e.target.value) }))}
        />

        <input
          className="rounded-lg border px-3 py-2"
          type="number"
          step="0.01"
          min="0"
          placeholder="Payment"
          value={form.payment}
          onChange={(e) => setForm((s) => ({ ...s, payment: Number(e.target.value) }))}
        />

        <input
          className="rounded-lg border px-3 py-2"
          type="number"
          step="0.01"
          min="0"
          placeholder="Loan Taken"
          value={form.loan_taken}
          onChange={(e) => setForm((s) => ({ ...s, loan_taken: Number(e.target.value) }))}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving || members.length === 0 || loadingExisting}
          className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {saving
            ? existingTransaction
              ? 'Updating...'
              : 'Saving...'
            : existingTransaction
            ? 'Update Transaction'
            : 'Save Transaction'}
        </button>

        {existingTransaction ? (
          <span className="text-sm text-slate-500">
            Editing existing record for selected member/month
          </span>
        ) : null}
      </div>

      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </form>
  );
}