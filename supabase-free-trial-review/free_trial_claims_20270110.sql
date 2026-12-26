-- 2026-12-27 다트: 2027-01-10까지 계정당 1회 무료 체험, 실제 주문/결제와 분리.
create table public.free_trial_claims_20270110 (
 user_id uuid primary key references auth.users(id) on delete cascade,
 request_id uuid not null,
 service text not null check (service in ('tarot-daily','tarot-normal','tarot-special','saju-basic')),
 state text not null check (state in ('running','complete','failed')),
 attempts integer not null default 1 check (attempts between 1 and 2),
 result jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.free_trial_claims_20270110 enable row level security;
revoke all on public.free_trial_claims_20270110 from public, anon, authenticated;
grant select, insert, update on public.free_trial_claims_20270110 to service_role;
