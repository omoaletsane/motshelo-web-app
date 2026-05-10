create table if not exists public.members (
  id bigserial primary key,
  member_no integer unique not null,
  full_name text not null,
  phone text,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.months (
  id integer primary key,
  month_name text not null unique
);

insert into public.months (id, month_name)
values
  (1, 'January'),
  (2, 'February'),
  (3, 'March'),
  (4, 'April'),
  (5, 'May'),
  (6, 'June'),
  (7, 'July'),
  (8, 'August'),
  (9, 'September'),
  (10, 'October'),
  (11, 'November'),
  (12, 'December')
on conflict (id) do nothing;

create table if not exists public.member_transactions (
  id bigserial primary key,
  member_id bigint not null references public.members(id) on delete cascade,
  txn_year integer not null,
  month_id integer not null references public.months(id),
  contribution numeric(12,2) not null default 500.00,
  savings numeric(12,2) not null default 0.00,
  payment numeric(12,2) not null default 0.00,
  loan_taken numeric(12,2) not null default 0.00,
  created_at timestamptz not null default now(),
  unique(member_id, txn_year, month_id),
  constraint contribution_fixed check (contribution = 500.00),
  constraint savings_non_negative check (savings >= 0),
  constraint payment_non_negative check (payment >= 0),
  constraint loan_taken_non_negative check (loan_taken >= 0)
);

create table if not exists public.audit_logs (
  id bigserial primary key,
  user_email text,
  action text not null,
  table_name text not null,
  record_id bigint,
  action_time timestamptz not null default now(),
  details jsonb not null default '{}'::jsonb
);

create or replace view public.v_member_monthly_positions as
with ordered as (
  select
    mt.id,
    mt.member_id,
    m.full_name,
    mt.txn_year,
    mt.month_id,
    mo.month_name,
    mt.contribution,
    mt.savings,
    mt.payment,
    mt.loan_taken,
    sum(mt.contribution + mt.savings)
      over (partition by mt.member_id, mt.txn_year order by mt.month_id rows between unbounded preceding and current row) as balance,
    sum(mt.loan_taken - mt.payment)
      over (partition by mt.member_id, mt.txn_year order by mt.month_id rows between unbounded preceding and current row) as loan_balance
  from public.member_transactions mt
  join public.members m on m.id = mt.member_id
  join public.months mo on mo.id = mt.month_id
)
select * from ordered;

create or replace view public.v_december_distribution as
select
  member_id,
  full_name,
  txn_year,
  max(balance) filter (where month_id = 11) as balance_brought_forward,
  max(loan_balance) filter (where month_id = 11) as loan_balance_before_december,
  (max(balance) filter (where month_id = 11) - coalesce(max(loan_balance) filter (where month_id = 12), max(loan_balance) filter (where month_id = 11), 0)) as distribution
from public.v_member_monthly_positions
group by member_id, full_name, txn_year;
