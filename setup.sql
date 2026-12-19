create table public.folios (
 owner uuid primary key references auth.users on delete cascade default auth.uid(),
 data jsonb not null,
 revision int not null default 0
);
alter table public.folios enable row level security;
revoke all on public.folios from anon, authenticated;
grant select,insert,update on public.folios to authenticated;
create policy own_folio on public.folios for all to authenticated
using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
