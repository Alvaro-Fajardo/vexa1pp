-- VEXA: tabla de sincronización (ejecutar una vez en Supabase > SQL Editor)
-- Una fila por usuario con su copia completa. RLS: cada usuario solo
-- puede leer y escribir su propia fila.

create table if not exists public.vexa_copias (
  user_id uuid primary key references auth.users (id) on delete cascade,
  copia jsonb not null,
  actualizado_en timestamptz not null default now()
);

alter table public.vexa_copias enable row level security;

drop policy if exists "vexa leer propia copia" on public.vexa_copias;
create policy "vexa leer propia copia"
  on public.vexa_copias for select
  using (auth.uid() = user_id);

drop policy if exists "vexa crear propia copia" on public.vexa_copias;
create policy "vexa crear propia copia"
  on public.vexa_copias for insert
  with check (auth.uid() = user_id);

drop policy if exists "vexa actualizar propia copia" on public.vexa_copias;
create policy "vexa actualizar propia copia"
  on public.vexa_copias for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "vexa borrar propia copia" on public.vexa_copias;
create policy "vexa borrar propia copia"
  on public.vexa_copias for delete
  using (auth.uid() = user_id);
