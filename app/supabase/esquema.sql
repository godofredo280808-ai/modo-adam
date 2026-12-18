-- Modo Adam · Social
-- Se pega entero en Supabase > SQL Editor > Run. Se puede volver a ejecutar: borra y crea de nuevo (se pierden los datos de Social).
-- Regla de oro: cada uno ve lo suyo y lo de sus amigos. Nada más.

drop table if exists public.avisos, public.reto_gente, public.retos, public.recetas_pub, public.comentarios,
  public.respetos, public.posts, public.bloqueos, public.amistades, public.perfiles cascade;

-- ---------- Perfiles ----------
create table public.perfiles (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 1 and 30),
  codigo text unique not null default '',
  rango smallint, nivel smallint,                     -- rango general
  racha int not null default 0,
  mes int not null default 0,                         -- entrenos este mes
  destacados jsonb not null default '[]',             -- [{id, nombre, rango, nivel}]
  musculos jsonb not null default '{}',               -- {lat: puntos, ...} para el mapa
  actualizado timestamptz not null default now(),
  creado timestamptz not null default now()
);

-- Código de amigo: tres letras del nombre y tres números (GUI-726)
create or replace function public.poner_codigo() returns trigger language plpgsql set search_path = '' as $$
declare base text; c text;
begin
  base := upper(left(regexp_replace(translate(new.nombre, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN'), '[^A-Za-z]', '', 'g'), 3));
  base := rpad(coalesce(nullif(base, ''), 'ADM'), 3, 'X');
  loop
    c := base || '-' || lpad((floor(random() * 900) + 100)::int::text, 3, '0');
    exit when not exists (select 1 from public.perfiles where codigo = c);
  end loop;
  new.codigo := c;
  return new;
end $$;
create trigger perfiles_codigo before insert on public.perfiles for each row execute function public.poner_codigo();

-- ---------- Amistades y bloqueos ----------
create table public.amistades (
  de uuid not null references public.perfiles on delete cascade,
  para uuid not null references public.perfiles on delete cascade,
  aceptada boolean not null default false,
  creado timestamptz not null default now(),
  primary key (de, para),
  check (de <> para)
);
create table public.bloqueos (
  quien uuid not null default auth.uid() references public.perfiles on delete cascade,
  bloqueado uuid not null references public.perfiles on delete cascade,
  primary key (quien, bloqueado)
);

create or replace function public.son_amigos(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select a = b or exists (select 1 from public.amistades
    where aceptada and ((de = a and para = b) or (de = b and para = a)))
$$;
create or replace function public.se_conocen(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select a = b or exists (select 1 from public.amistades where (de = a and para = b) or (de = b and para = a))
$$;

-- ---------- Publicaciones ----------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  creado timestamptz not null default now(),
  titulo text check (char_length(titulo) <= 80),
  texto text check (char_length(texto) <= 500),
  hito text check (char_length(hito) <= 80),          -- "Chadlite en fondos"
  foto text,                                          -- ruta en el cajón "fotos"
  entreno jsonb not null                              -- {nombre, minutos, series, kilos, ejercicios: [{id, nombre, series, rango, nivel}]}
);
create index on public.posts (autor, creado desc);
create table public.respetos (
  post uuid not null references public.posts on delete cascade,
  quien uuid not null default auth.uid() references public.perfiles on delete cascade,
  primary key (post, quien)
);
create table public.comentarios (
  id uuid primary key default gen_random_uuid(),
  post uuid not null references public.posts on delete cascade,
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 300),
  creado timestamptz not null default now()
);
create index on public.comentarios (post, creado);

create table public.recetas_pub (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references public.perfiles on delete cascade,
  nombre text not null check (char_length(nombre) <= 60),
  kcal int, prot int,
  datos jsonb not null,                               -- la receta entera para poder guardarla
  creado timestamptz not null default now()
);

-- ---------- Retos ----------
create table public.retos (
  id uuid primary key default gen_random_uuid(),
  creador uuid not null default auth.uid() references public.perfiles on delete cascade,
  ejercicio text not null,
  nombre_ej text not null,
  modo text not null check (modo in ('peso', 'repes', 'mejora')),
  peso numeric,                                       -- para "más repes": todos con este peso
  apuesta text check (char_length(apuesta) <= 80),
  empieza timestamptz not null default now(),
  acaba timestamptz not null,
  creado timestamptz not null default now()
);
create table public.reto_gente (
  reto uuid not null references public.retos on delete cascade,
  quien uuid not null references public.perfiles on delete cascade,
  estado text not null default 'invitado' check (estado in ('invitado', 'dentro', 'fuera')),
  marca numeric, detalle text check (char_length(detalle) <= 60), base numeric,
  actualizado timestamptz not null default now(),
  primary key (reto, quien)
);
create or replace function public.en_reto(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reto_gente where reto = r and quien = auth.uid())
$$;

create or replace function public.comparten_reto(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reto_gente x join public.reto_gente y on x.reto = y.reto where x.quien = a and y.quien = b)
$$;

-- ---------- Avisos (notificaciones) ----------
create table public.avisos (
  id bigint generated always as identity primary key,
  para uuid not null references public.perfiles on delete cascade,
  de uuid references public.perfiles on delete cascade,
  tipo text not null,                                 -- solicitud, respeto, comentario, reto, adelanta, pica
  texto text not null,
  ref uuid,
  leido boolean not null default false,
  creado timestamptz not null default now()
);
create index on public.avisos (para, creado desc);

-- ---------- Reglas de acceso por fila ----------
alter table public.perfiles enable row level security;
alter table public.amistades enable row level security;
alter table public.bloqueos enable row level security;
alter table public.posts enable row level security;
alter table public.respetos enable row level security;
alter table public.comentarios enable row level security;
alter table public.recetas_pub enable row level security;
alter table public.retos enable row level security;
alter table public.reto_gente enable row level security;
alter table public.avisos enable row level security;

create policy ver on public.perfiles for select to authenticated
  using (public.se_conocen((select auth.uid()), id) or public.comparten_reto((select auth.uid()), id));
create policy crear on public.perfiles for insert to authenticated with check (id = (select auth.uid()));
create policy cambiar on public.perfiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy ver on public.amistades for select to authenticated using ((select auth.uid()) in (de, para));
create policy quitar on public.amistades for delete to authenticated using ((select auth.uid()) in (de, para));

create policy ver on public.bloqueos for select to authenticated using (quien = (select auth.uid()));
create policy quitar on public.bloqueos for delete to authenticated using (quien = (select auth.uid()));

create policy ver on public.posts for select to authenticated using (public.son_amigos((select auth.uid()), autor));
create policy crear on public.posts for insert to authenticated with check (autor = (select auth.uid()));
create policy borrar on public.posts for delete to authenticated using (autor = (select auth.uid()));

create policy ver on public.respetos for select to authenticated using (exists (select 1 from public.posts p where p.id = post));
create policy dar on public.respetos for insert to authenticated with check (quien = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post));
create policy quitar on public.respetos for delete to authenticated using (quien = (select auth.uid()));

create policy ver on public.comentarios for select to authenticated using (exists (select 1 from public.posts p where p.id = post));
create policy crear on public.comentarios for insert to authenticated with check (autor = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post));
create policy borrar on public.comentarios for delete to authenticated
  using (autor = (select auth.uid()) or exists (select 1 from public.posts p where p.id = post and p.autor = (select auth.uid())));

create policy ver on public.recetas_pub for select to authenticated using (public.son_amigos((select auth.uid()), autor));
create policy crear on public.recetas_pub for insert to authenticated with check (autor = (select auth.uid()));
create policy borrar on public.recetas_pub for delete to authenticated using (autor = (select auth.uid()));

create policy ver on public.retos for select to authenticated using (public.en_reto(id));
create policy ver on public.reto_gente for select to authenticated using (public.en_reto(reto));
create policy cambiar on public.reto_gente for update to authenticated using (quien = (select auth.uid())) with check (quien = (select auth.uid()));

create policy ver on public.avisos for select to authenticated using (para = (select auth.uid()));
create policy leer on public.avisos for update to authenticated using (para = (select auth.uid())) with check (para = (select auth.uid()));
create policy borrar on public.avisos for delete to authenticated using (para = (select auth.uid()));

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- Lo que se puede cambiar de cada cosa
revoke update on public.perfiles from authenticated;
grant update (nombre, rango, nivel, racha, mes, destacados, musculos, actualizado) on public.perfiles to authenticated;
revoke update on public.reto_gente from authenticated;
grant update (estado, marca, detalle, base, actualizado) on public.reto_gente to authenticated;
revoke update on public.avisos from authenticated;
grant update (leido) on public.avisos to authenticated;

-- ---------- Funciones que usa la app ----------
create or replace function public.pedir_amistad(cod text) returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); otro public.perfiles;
begin
  select * into otro from public.perfiles where codigo = upper(btrim(cod));
  if otro.id is null then raise exception 'No hay nadie con ese código'; end if;
  if otro.id = yo then raise exception 'Ese es tu código'; end if;
  if exists (select 1 from public.bloqueos where (quien = yo and bloqueado = otro.id) or (quien = otro.id and bloqueado = yo))
    then raise exception 'No se puede'; end if;
  if exists (select 1 from public.amistades where de = otro.id and para = yo) then
    update public.amistades set aceptada = true where de = otro.id and para = yo;
  else
    insert into public.amistades (de, para) values (yo, otro.id) on conflict do nothing;
  end if;
  return otro.nombre;
end $$;

create or replace function public.aceptar_amistad(quien uuid) returns void
language sql security definer set search_path = '' as $$
  update public.amistades set aceptada = true where de = quien and para = auth.uid()
$$;

create or replace function public.bloquear(quien uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.amistades where (de = auth.uid() and para = quien) or (de = quien and para = auth.uid());
  insert into public.bloqueos (quien, bloqueado) values (auth.uid(), quien) on conflict do nothing;
end $$;

create or replace function public.crear_reto(ejercicio text, nombre_ej text, modo text, peso numeric, apuesta text,
  dias int, invitados uuid[], marca numeric, detalle text, base numeric) returns uuid
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); r uuid; i uuid;
begin
  if coalesce(array_length(invitados, 1), 0) = 0 then raise exception 'Elige a alguien'; end if;
  foreach i in array invitados loop
    if not public.son_amigos(yo, i) or i = yo then raise exception 'Solo puedes retar a tus amigos'; end if;
  end loop;
  insert into public.retos (creador, ejercicio, nombre_ej, modo, peso, apuesta, acaba)
    values (yo, ejercicio, nombre_ej, modo, peso, apuesta, now() + make_interval(days => greatest(1, least(dias, 60))))
    returning id into r;
  insert into public.reto_gente (reto, quien, estado, marca, detalle, base) values (r, yo, 'dentro', marca, detalle, base);
  foreach i in array invitados loop
    insert into public.reto_gente (reto, quien) values (r, i) on conflict do nothing;
  end loop;
  return r;
end $$;

create or replace function public.picar(r uuid, a uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare n text; e text;
begin
  if not public.en_reto(r) or not exists (select 1 from public.reto_gente where reto = r and quien = a) then return; end if;
  if exists (select 1 from public.avisos where para = a and de = auth.uid() and tipo = 'pica' and ref = r and creado > now() - interval '1 hour') then return; end if;
  select nombre into n from public.perfiles where id = auth.uid();
  select nombre_ej into e from public.retos where id = r;
  insert into public.avisos (para, de, tipo, texto, ref) values (a, auth.uid(), 'pica', n || ' te pica en ' || lower(e), r);
end $$;

create or replace function public.borrar_mi_cuenta() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.pedir_amistad(text), public.aceptar_amistad(uuid), public.bloquear(uuid),
  public.crear_reto(text, text, text, numeric, text, int, uuid[], numeric, text, numeric), public.picar(uuid, uuid),
  public.borrar_mi_cuenta(), public.son_amigos(uuid, uuid), public.se_conocen(uuid, uuid), public.en_reto(uuid), public.comparten_reto(uuid, uuid) to authenticated;

-- ---------- Avisos automáticos ----------
create or replace function public.aviso_amistad() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text;
begin
  select nombre into n from public.perfiles where id = new.de;
  if tg_op = 'INSERT' then
    insert into public.avisos (para, de, tipo, texto) values (new.para, new.de, 'solicitud', n || ' quiere ser tu amigo');
  elsif new.aceptada and not old.aceptada then
    delete from public.avisos where para = new.para and de = new.de and tipo = 'solicitud';
    select nombre into n from public.perfiles where id = new.para;
    insert into public.avisos (para, de, tipo, texto) values (new.de, new.para, 'amigo', n || ' ya es tu amigo');
  end if;
  return new;
end $$;
create trigger amistades_aviso after insert or update on public.amistades for each row execute function public.aviso_amistad();

create or replace function public.aviso_respeto() returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.posts; n text;
begin
  select * into p from public.posts where id = new.post;
  if p.autor = new.quien then return new; end if;
  select nombre into n from public.perfiles where id = new.quien;
  insert into public.avisos (para, de, tipo, texto, ref)
    values (p.autor, new.quien, 'respeto', n || ' te da respeto por ' || coalesce(p.entreno ->> 'nombre', 'tu entreno'), p.id);
  return new;
end $$;
create trigger respetos_aviso after insert on public.respetos for each row execute function public.aviso_respeto();

create or replace function public.aviso_comentario() returns trigger language plpgsql security definer set search_path = '' as $$
declare a uuid; n text;
begin
  select autor into a from public.posts where id = new.post;
  if a = new.autor then return new; end if;
  select nombre into n from public.perfiles where id = new.autor;
  insert into public.avisos (para, de, tipo, texto, ref) values (a, new.autor, 'comentario', n || ' ha comentado: «' || left(new.texto, 80) || '»', new.post);
  return new;
end $$;
create trigger comentarios_aviso after insert on public.comentarios for each row execute function public.aviso_comentario();

create or replace function public.aviso_reto() returns trigger language plpgsql security definer set search_path = '' as $$
declare r public.retos; n text; lider uuid; antes uuid;
begin
  select * into r from public.retos where id = new.reto;
  if tg_op = 'INSERT' then
    if new.estado = 'invitado' then
      select nombre into n from public.perfiles where id = r.creador;
      insert into public.avisos (para, de, tipo, texto, ref) values (new.quien, r.creador, 'reto', n || ' te reta a ' || lower(r.nombre_ej), r.id);
    end if;
    return new;
  end if;
  if new.marca is distinct from old.marca and new.marca is not null and new.estado = 'dentro' then
    select quien into lider from public.reto_gente where reto = new.reto and estado = 'dentro' and marca is not null
      order by marca desc, actualizado limit 1;
    -- quien iba primero antes de esta marca
    select quien into antes from public.reto_gente where reto = new.reto and estado = 'dentro' and marca is not null
      and quien <> new.quien and marca >= coalesce(old.marca, -1) order by marca desc, actualizado limit 1;
    if lider = new.quien and antes is not null then
      select nombre into n from public.perfiles where id = new.quien;
      insert into public.avisos (para, de, tipo, texto, ref) values (antes, new.quien, 'adelanta', n || ' te ha quitado el primer puesto en ' || lower(r.nombre_ej), r.id);
    end if;
  end if;
  return new;
end $$;
create trigger reto_gente_aviso after insert or update on public.reto_gente for each row execute function public.aviso_reto();

-- ---------- Fotos de las publicaciones (cajón privado) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('fotos', 'fotos', false, 600000, array['image/jpeg', 'image/webp'])
  on conflict (id) do update set public = false, file_size_limit = 600000, allowed_mime_types = array['image/jpeg', 'image/webp'];

drop policy if exists "fotos subir" on storage.objects;
drop policy if exists "fotos ver" on storage.objects;
drop policy if exists "fotos borrar" on storage.objects;
create policy "fotos subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos ver" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and public.son_amigos((select auth.uid()), ((storage.foldername(name))[1])::uuid));
create policy "fotos borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
