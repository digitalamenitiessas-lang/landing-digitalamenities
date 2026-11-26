/**
 * Crea (o actualiza) las tablas del club de beneficios.
 * Uso: npm run db:setup
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import postgres from "postgres";

const here = dirname(fileURLToPath(import.meta.url));

async function cargarEnvLocal() {
  // next dev lee .env.local solo; este script corre fuera de Next.
  try {
    const contenido = await readFile(join(here, "..", ".env.local"), "utf8");

    for (const linea of contenido.split("\n")) {
      const limpia = linea.trim();

      if (!limpia || limpia.startsWith("#")) {
        continue;
      }

      const corte = limpia.indexOf("=");

      if (corte === -1) {
        continue;
      }

      const clave = limpia.slice(0, corte).trim();
      const valor = limpia.slice(corte + 1).trim().replace(/^["']|["']$/g, "");

      if (!(clave in process.env)) {
        process.env[clave] = valor;
      }
    }
  } catch {
    // Sin .env.local: se espera DATABASE_URL en el entorno.
  }
}

await cargarEnvLocal();

const url = process.env.DATABASE_URL;

if (!url) {
  console.error(
    "Falta DATABASE_URL. Cargala en .env.local o pasala por entorno.\n" +
      "Ejemplo: DATABASE_URL=postgres://usuario:clave@host/base?sslmode=require"
  );
  process.exit(1);
}

const schema = await readFile(join(here, "..", "db", "schema.sql"), "utf8");
const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });

try {
  await sql.unsafe(schema);
  const [{ total }] = await sql`select count(*)::int as total from club_miembros`;
  console.log(`Listo. La tabla club_miembros existe y tiene ${total} registro(s).`);
} catch (error) {
  console.error("No se pudo aplicar el esquema:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
