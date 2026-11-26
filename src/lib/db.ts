import postgres from "postgres";

type Sql = ReturnType<typeof postgres>;

// En dev, Next recarga los módulos en cada cambio. Sin este cache cada recarga
// abriría una conexión nueva y la anterior quedaría colgada.
const cache = globalThis as unknown as { __clubSql?: Sql | null };

/**
 * Devuelve el cliente de Postgres, o null si no hay DATABASE_URL configurada.
 * Null no es un error: permite que el sitio compile y despliegue sin base,
 * y que las rutas del club respondan "no configurado" en vez de romper.
 */
export function getSql(): Sql | null {
  const url = process.env.DATABASE_URL;

  if (!url) {
    return null;
  }

  if (!cache.__clubSql) {
    cache.__clubSql = postgres(url, {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      // Los poolers en modo transacción (Supabase, Neon, pgbouncer) no
      // soportan sentencias preparadas.
      prepare: false,
      onnotice: () => {}
    });
  }

  return cache.__clubSql;
}
