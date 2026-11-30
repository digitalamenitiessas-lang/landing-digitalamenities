import type { NextRequest } from "next/server";

/**
 * Recibe las vistas y eventos de src/lib/medir.ts y los guarda en Supabase
 * con `registrar_evento_web()` (paso 29 del dashboard). Pasa por acá, y no
 * directo desde el navegador, para que la clave de Supabase no viaje en la
 * página y para poder filtrar bots y frenar a quien mande de más.
 *
 * Responde siempre 204: la medición nunca le rompe nada a quien navega.
 * Sin SUPABASE_URL o SUPABASE_ANON_KEY no guarda nada.
 */

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|node-fetch/i;

const VENTANA_MS = 60_000;
const MAXIMO_POR_VENTANA = 120;
const recientes = new Map<string, number[]>();

function demasiados(clave: string): boolean {
  const ahora = Date.now();
  const hits = (recientes.get(clave) ?? []).filter((t) => ahora - t < VENTANA_MS);
  hits.push(ahora);
  recientes.set(clave, hits);
  if (recientes.size > 2000) recientes.clear();
  return hits.length > MAXIMO_POR_VENTANA;
}

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);

const nada = () => new Response(null, { status: 204 });

export async function POST(request: NextRequest) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return nada();

  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOTS.test(ua)) return nada();

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "sin-ip";
  if (demasiados(ip)) return nada();

  let cuerpo: Record<string, unknown>;
  try {
    const crudo = await request.text();
    if (crudo.length > 2000) return nada();
    cuerpo = JSON.parse(crudo) as Record<string, unknown>;
  } catch {
    return nada();
  }

  const tipo = cuerpo.t === "vista" || cuerpo.t === "evento" ? cuerpo.t : null;
  const ruta = texto(cuerpo.r, 200);
  if (!tipo || !ruta) return nada();

  try {
    await fetch(`${SUPABASE_URL}/rest/v1/rpc/registrar_evento_web`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        p_tipo: tipo,
        p_nombre: texto(cuerpo.n, 40),
        p_ruta: ruta,
        p_referente: texto(cuerpo.ref, 100),
        p_dispositivo: texto(cuerpo.d, 10),
        p_sesion: texto(cuerpo.s, 40)
      }),
      signal: AbortSignal.timeout(4000)
    });
  } catch (error) {
    console.warn("[medir] no se pudo guardar el evento:", error);
  }

  return nada();
}
