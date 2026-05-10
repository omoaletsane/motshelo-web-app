'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function MemberForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    member_no: '',
    full_name: '',
    phone: '',
    email: '',
  });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_no: Number(form.member_no),
          full_name: form.full_name,
          phone: form.phone || null,
          email: form.email || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message ?? 'Failed to save member.');
        return;
      }

      setMessage(data.message ?? 'Member saved successfully.');
      setForm({
        member_no: '',
        full_name: '',
        phone: '',
        email: '',
      });
      router.refresh();
    } catch (error) {
      setMessage(`Unexpected error: ${String(error)}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Add Member</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <input
          className="rounded-lg border px-3 py-2"
          placeholder="Member Number"
          type="number"
          value={form.member_no}
          onChange={(e) => setForm((s) => ({ ...s, member_no: e.target.value }))}
          required
        />

        <input
          className="rounded-lg border px-3 py-2"
          placeholder="Full Name"
          value={form.full_name}
          onChange={(e) => setForm((s) => ({ ...s, full_name: e.target.value }))}
          required
        />

        <input
          className="rounded-lg border px-3 py-2"
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
        />

        <input
          className="rounded-lg border px-3 py-2"
          placeholder="Email (optional)"
          type="email"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Member'}
        </button>
        {message ? <p className="text-sm text-slate-500">{message}</p> : null}
      </div>
    </form>
  );
}