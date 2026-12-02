create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  category text not null check (category in (
    'salary', 'freelance', 'investment', 'food', 'transport', 'shopping',
    'bills', 'entertainment', 'health', 'education', 'other'
  )),
  amount numeric(14, 2) not null check (amount > 0),
  type text not null check (type in ('income', 'expense')),
  transaction_date date not null default current_date,
  account text not null check (char_length(btrim(account)) between 1 and 80),
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint transactions_type_category_check check (
    (type = 'income' and category in ('salary', 'freelance', 'investment', 'other'))
    or (type = 'expense' and category not in ('salary', 'freelance', 'investment'))
  )
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in (
    'food', 'transport', 'shopping', 'bills', 'entertainment', 'health',
    'education', 'other'
  )),
  allocated_amount numeric(14, 2) not null check (allocated_amount > 0),
  period_start date not null default date_trunc('month', current_date)::date,
  color text not null default '#16A34A' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  icon_name text not null default 'wallet' check (char_length(icon_name) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint budgets_user_category_period_unique unique (user_id, category, period_start)
);

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  target_amount numeric(14, 2) not null check (target_amount > 0),
  target_date date,
  category text not null default 'General' check (char_length(category) between 1 and 80),
  icon_name text not null default 'target' check (char_length(icon_name) between 1 and 40),
  color text not null default '#16A34A' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint savings_goals_id_user_unique unique (id, user_id)
);

create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null,
  amount numeric(14, 2) not null check (amount > 0),
  contribution_date date not null default current_date,
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  constraint goal_contributions_goal_owner_fk
    foreign key (goal_id, user_id)
    references public.savings_goals(id, user_id)
    on delete cascade
);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, transaction_date desc);
create index if not exists budgets_user_period_idx
  on public.budgets (user_id, period_start desc);
create index if not exists savings_goals_user_created_idx
  on public.savings_goals (user_id, created_at desc);
create index if not exists goal_contributions_user_goal_date_idx
  on public.goal_contributions (user_id, goal_id, contribution_date desc);

create or replace function public.set_fintrack_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_fintrack_updated_at();

drop trigger if exists budgets_set_updated_at on public.budgets;
create trigger budgets_set_updated_at
  before update on public.budgets
  for each row execute function public.set_fintrack_updated_at();

drop trigger if exists savings_goals_set_updated_at on public.savings_goals;
create trigger savings_goals_set_updated_at
  before update on public.savings_goals
  for each row execute function public.set_fintrack_updated_at();

alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.savings_goals enable row level security;
alter table public.goal_contributions enable row level security;

drop policy if exists "Users manage their own transactions" on public.transactions;
create policy "Users manage their own transactions"
  on public.transactions for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own budgets" on public.budgets;
create policy "Users manage their own budgets"
  on public.budgets for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own savings goals" on public.savings_goals;
create policy "Users manage their own savings goals"
  on public.savings_goals for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own goal contributions" on public.goal_contributions;
create policy "Users manage their own goal contributions"
  on public.goal_contributions for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.transactions, public.budgets, public.savings_goals, public.goal_contributions
  from anon, public;
grant select, insert, update, delete
  on public.transactions, public.budgets, public.savings_goals, public.goal_contributions
  to authenticated;
grant usage on schema public to authenticated;
revoke all on function public.set_fintrack_updated_at() from public, anon;
grant execute on function public.set_fintrack_updated_at() to authenticated;
