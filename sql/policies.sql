alter table public.members enable row level security;
alter table public.member_transactions enable row level security;
alter table public.audit_logs enable row level security;

create policy "authenticated users can view members"
on public.members for select
using (auth.role() = 'authenticated');

create policy "authenticated users can insert members"
on public.members for insert
with check (auth.role() = 'authenticated');

create policy "authenticated users can view transactions"
on public.member_transactions for select
using (auth.role() = 'authenticated');

create policy "authenticated users can insert transactions"
on public.member_transactions for insert
with check (auth.role() = 'authenticated');
