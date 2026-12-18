-- Tables
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  credits int not null default 10 check (credits >= 0)
);

create table public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('lyrics','music_prompt')),
  input jsonb not null,
  output text,
  cost int not null,
  status text not null default 'pending' check (status in ('pending','done','failed')),
  created_at timestamptz not null default now()
);
create index generations_user_created_idx on public.generations (user_id, created_at desc);

-- New users get a profile with 10 credits
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Row level security: users can only read their own rows
alter table public.profiles enable row level security;
alter table public.generations enable row level security;
grant select on public.profiles to authenticated;
grant select on public.generations to authenticated;
create policy "read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "read own generations" on public.generations
  for select to authenticated using (auth.uid() = user_id);

-- Atomically reserve credits (fails if balance is too low)
create or replace function public.reserve_credits(p_cost int, p_type text, p_input jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare gen_id uuid;
begin
  if auth.uid() is null then raise exception 'UNAUTHORIZED'; end if;
  update profiles set credits = credits - p_cost
   where id = auth.uid() and credits >= p_cost;
  if not found then raise exception 'INSUFFICIENT_CREDITS'; end if;
  insert into generations (user_id, type, input, cost, status)
   values (auth.uid(), p_type, p_input, p_cost, 'pending')
   returning id into gen_id;
  return gen_id;
end $$;

-- Mark a generation as successful and store the output
create or replace function public.complete_generation(p_gen uuid, p_output text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update generations set output = p_output, status = 'done'
   where id = p_gen and user_id = auth.uid() and status = 'pending';
end $$;

-- Refund credits when the AI call fails
create or replace function public.refund_credits(p_gen uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g generations;
begin
  select * into g from generations
   where id = p_gen and user_id = auth.uid() and status = 'pending' for update;
  if found then
    update profiles set credits = credits + g.cost where id = g.user_id;
    update generations set status = 'failed' where id = p_gen;
  end if;
end $$;

revoke execute on function public.reserve_credits(int, text, jsonb) from public, anon;
revoke execute on function public.complete_generation(uuid, text) from public, anon;
revoke execute on function public.refund_credits(uuid) from public, anon;
grant execute on function public.reserve_credits(int, text, jsonb) to authenticated;
grant execute on function public.complete_generation(uuid, text) to authenticated;
grant execute on function public.refund_credits(uuid) to authenticated;