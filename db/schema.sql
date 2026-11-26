-- Club de beneficios — esquema.
-- Correr con: npm run db:setup  (usa DATABASE_URL)
-- Es idempotente: se puede correr las veces que haga falta.

create table if not exists club_miembros (
  id            bigint generated always as identity primary key,

  -- A qué club pertenece. Coincide con el slug de src/data/club.ts.
  cliente       text        not null,
  -- Sucursal desde la que se escaneó el QR. Puede ser null si el cliente
  -- todavía no cargó sus sucursales.
  sucursal      text,
  -- Dónde estaba el QR: mesa, barra, instagram, sala-de-profes…
  origen        text,

  nombre        text        not null,
  whatsapp      text        not null,          -- normalizado: solo dígitos
  email         text,
  cumple_dia    smallint    check (cumple_dia between 1 and 31),
  cumple_mes    smallint    check (cumple_mes between 1 and 12),
  barrio        text,

  codigo        text        not null,
  vence_el      timestamptz not null,
  canjeado_el   timestamptz,
  canjeado_por  text,

  -- Cuándo aceptó que guardáramos sus datos. Sin esto no hay cómo probar el
  -- consentimiento que exige la Ley 25.326.
  consintio_el  timestamptz,
  -- Cuándo pidió la baja. Si está cargado, no se le manda nada.
  baja_el       timestamptz,

  creado_el     timestamptz not null default now()
);

-- Para instalaciones que ya tenían la tabla creada antes de estas columnas.
alter table club_miembros add column if not exists consintio_el timestamptz;
alter table club_miembros add column if not exists baja_el timestamptz;

-- Un código no se puede repetir dentro del mismo club.
create unique index if not exists club_miembros_codigo_idx
  on club_miembros (cliente, codigo);

-- Una persona, un alta: si vuelve a anotarse le devolvemos el código que ya
-- tenía en vez de fabricarle uno nuevo.
create unique index if not exists club_miembros_whatsapp_idx
  on club_miembros (cliente, whatsapp);

-- Para la campaña de cumpleaños.
create index if not exists club_miembros_cumple_idx
  on club_miembros (cliente, cumple_mes, cumple_dia);
