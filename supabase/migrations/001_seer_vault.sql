-- Seer Vault persistence schema for anonymous guest sessions (and future user accounts)
create table if not exists public.seer_vault_states (
  guest_id text primary key,
  reels jsonb not null default '[]'::jsonb,
  must_try_dishes jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_seer_vault_states_updated_at
  on public.seer_vault_states (updated_at desc);

alter table public.seer_vault_states enable row level security;

-- Server-side proxy uses the service role key; deny anonymous direct table access by default.
create policy "Service role manages seer_vault_states"
  on public.seer_vault_states
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
