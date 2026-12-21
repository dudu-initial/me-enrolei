-- me enROLÊi: executar no SQL Editor de um projeto Supabase.
-- Auth usa OTP de e-mail do Supabase; nenhuma senha ou PIN é guardado aqui.
create schema if not exists private;

create table if not exists public.role_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  owner_id uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.role_members (
  group_id uuid not null references public.role_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  email text not null,
  joined_at timestamptz not null default now(),
  primary key (group_id,user_id)
);
create index if not exists role_members_user on public.role_members(user_id);
create table if not exists public.role_invites (
  token uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.role_groups(id) on delete cascade,
  email text not null,
  created_by uuid not null references auth.users(id),
  expires_at timestamptz not null default (now()+interval '7 days'),
  used_at timestamptz
);
create table if not exists public.role_catalog (
  id text primary key,
  city_id text not null
);
create table if not exists public.role_rounds (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.role_groups(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  city_id text not null,
  options text[] not null check (cardinality(options) between 1 and 65),
  participants uuid[] not null,
  threshold integer not null check (threshold >= 1),
  selected_id text,
  plan jsonb,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists role_rounds_group on public.role_rounds(group_id,created_at desc);
create table if not exists public.role_votes (
  round_id uuid not null references public.role_rounds(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (round_id,user_id)
);

alter table public.role_groups enable row level security;
alter table public.role_members enable row level security;
alter table public.role_invites enable row level security;
alter table public.role_catalog enable row level security;
alter table public.role_rounds enable row level security;
alter table public.role_votes enable row level security;
revoke all on public.role_groups,public.role_members,public.role_invites,public.role_catalog,public.role_rounds,public.role_votes from anon,authenticated;
grant select on public.role_groups,public.role_members,public.role_rounds,public.role_votes to authenticated;

create or replace function private.role_is_member(p_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.role_members where group_id=p_group and user_id=(select auth.uid()))
$$;
revoke all on function private.role_is_member(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.role_is_member(uuid) to authenticated;
create policy "members read group" on public.role_groups for select to authenticated using (private.role_is_member(id));
create policy "members read roster" on public.role_members for select to authenticated using (private.role_is_member(group_id));
create policy "members read rounds" on public.role_rounds for select to authenticated using (private.role_is_member(group_id));
create policy "members read votes" on public.role_votes for select to authenticated using (
  exists(select 1 from public.role_rounds r where r.id=round_id and private.role_is_member(r.group_id))
);

create or replace function public.role_create_group(p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_email text;
begin
  if auth.uid() is null then raise exception 'Entre com seu e-mail'; end if;
  if char_length(trim(p_name)) not between 2 and 80 then raise exception 'Nome inválido'; end if;
  v_email:=lower(coalesce(auth.jwt()->>'email',''));
  if v_email='' then raise exception 'E-mail verificado necessário'; end if;
  insert into public.role_groups(name,owner_id) values(trim(p_name),auth.uid()) returning id into v_id;
  insert into public.role_members(group_id,user_id,email) values(v_id,auth.uid(),v_email);
  return v_id;
end $$;

create or replace function public.role_invite(p_group uuid,p_email text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_token uuid; v_email text;
begin
  if not exists(select 1 from public.role_groups where id=p_group and owner_id=auth.uid()) then raise exception 'Somente o criador convida'; end if;
  v_email:=lower(trim(p_email));
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' or char_length(v_email)>254 then raise exception 'E-mail inválido'; end if;
  insert into public.role_invites(group_id,email,created_by) values(p_group,v_email,auth.uid()) returning token into v_token;
  return v_token;
end $$;

create or replace function public.role_join(p_token uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_invite public.role_invites%rowtype; v_email text;
begin
  if auth.uid() is null then raise exception 'Entre com seu e-mail'; end if;
  v_email:=lower(coalesce(auth.jwt()->>'email',''));
  select * into v_invite from public.role_invites where token=p_token for update;
  if not found or v_invite.used_at is not null or v_invite.expires_at<now() then raise exception 'Convite inválido ou vencido'; end if;
  if v_invite.email<>v_email then raise exception 'Entre com o e-mail indicado no convite'; end if;
  insert into public.role_members(group_id,user_id,email) values(v_invite.group_id,auth.uid(),v_email) on conflict do nothing;
  update public.role_invites set used_at=now() where token=p_token;
  return v_invite.group_id;
end $$;

create or replace function public.role_start_round(p_group uuid,p_city text,p_options text[])
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_members uuid[];
begin
  if not private.role_is_member(p_group) then raise exception 'Acesso negado'; end if;
  -- A trava serializa a criação de rodadas no mesmo grupo.
  perform 1 from public.role_groups where id=p_group for update;
  if cardinality(p_options) is null or cardinality(p_options) not between 1 and 65
    or cardinality(p_options)<>(select count(distinct x) from unnest(p_options) x)
    or exists(select 1 from unnest(p_options) x left join public.role_catalog c on c.id=x and c.city_id=p_city where c.id is null)
  then raise exception 'Opções inválidas para a cidade'; end if;
  select array_agg(user_id order by user_id) into v_members from public.role_members where group_id=p_group;
  if cardinality(v_members)<2 then raise exception 'Convide ao menos mais uma pessoa'; end if;
  if exists(select 1 from public.role_rounds where group_id=p_group and selected_id is null) then raise exception 'Já existe uma rodada em andamento'; end if;
  insert into public.role_rounds(group_id,created_by,city_id,options,participants,threshold)
  values(p_group,auth.uid(),p_city,p_options,v_members,ceil(cardinality(v_members)/2.0)::integer) returning id into v_id;
  return v_id;
end $$;

create or replace function public.role_vote(p_round uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_round public.role_rounds%rowtype; v_count integer; v_choice text;
begin
  select * into v_round from public.role_rounds where id=p_round for update;
  if not found or not private.role_is_member(v_round.group_id) or not (auth.uid()=any(v_round.participants)) then raise exception 'Você não participa desta rodada'; end if;
  if v_round.selected_id is not null then return v_round.selected_id; end if;
  insert into public.role_votes(round_id,user_id) values(p_round,auth.uid()) on conflict do nothing;
  select count(*) into v_count from public.role_votes where round_id=p_round;
  if v_count>=v_round.threshold then
    v_choice:=v_round.options[1+floor(random()*cardinality(v_round.options))::integer];
    update public.role_rounds set selected_id=v_choice,resolved_at=now() where id=p_round;
    return v_choice;
  end if;
  return null;
end $$;

create or replace function public.role_set_plan(p_round uuid,p_people integer,p_ticket numeric,p_food numeric,p_transport numeric,p_extras numeric)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_round public.role_rounds%rowtype; v_plan jsonb;
begin
  select * into v_round from public.role_rounds where id=p_round for update;
  if not found or v_round.selected_id is null or not private.role_is_member(v_round.group_id) then raise exception 'Resultado indisponível'; end if;
  if p_people not between 1 and 1000 or p_ticket is null or p_food is null or p_transport is null or p_extras is null
    or least(p_ticket,p_food,p_transport,p_extras)<0 or greatest(p_ticket,p_food,p_transport,p_extras)>100000
  then raise exception 'Valores inválidos'; end if;
  v_plan:=jsonb_build_object('people',p_people,'ticket',p_ticket,'food',p_food,'transport',p_transport,'extras',p_extras,
    'total',p_people*(p_ticket+p_food+p_transport)+p_extras,'updated_by',auth.uid(),'updated_at',now());
  update public.role_rounds set plan=v_plan where id=p_round;
  return v_plan;
end $$;

revoke all on function public.role_create_group(text),public.role_invite(uuid,text),public.role_join(uuid),public.role_start_round(uuid,text,text[]),public.role_vote(uuid),public.role_set_plan(uuid,integer,numeric,numeric,numeric,numeric) from public,anon;
grant execute on function public.role_create_group(text),public.role_invite(uuid,text),public.role_join(uuid),public.role_start_round(uuid,text,text[]),public.role_vote(uuid),public.role_set_plan(uuid,integer,numeric,numeric,numeric,numeric) to authenticated;
