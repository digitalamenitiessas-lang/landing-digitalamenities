/**
 * Medición propia, sin cookies y sin datos personales.
 *
 * Cada página vista y algunos eventos (abrir el formulario de contacto,
 * terminar una partida de truco, descargar un QR) se mandan a /api/v, que
 * los guarda en Supabase. Lo único que identifica algo es `sesion`: un
 * número al azar que vive en la pestaña (sessionStorage) y se pierde al
 * cerrarla. Sirve para contar visitas, no para seguir a nadie.
 *
 * Solo mide en digitalamenities.com.ar (no en localhost ni en previews).
 * Para que un celular del equipo no cuente: abrir la web una vez con
 * ?no-contar al final de la dirección. Con ?contar vuelve a contar.
 */

const SESION = "da:sesion";
const REFERENTE = "da:referente";
const NO_CONTAR = "da:no-contar";

let sesionEnMemoria = "";

function guardado(storage: Storage | undefined, clave: string): string | null {
  try {
    return storage?.getItem(clave) ?? null;
  } catch {
    return null;
  }
}

function guardar(storage: Storage | undefined, clave: string, valor: string | null) {
  try {
    if (valor === null) storage?.removeItem(clave);
    else storage?.setItem(clave, valor);
  } catch {
    // Sin almacenamiento: la medición sigue, solo que cuenta de más.
  }
}

function activa(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has("no-contar")) guardar(window.localStorage, NO_CONTAR, "1");
  if (params.has("contar")) guardar(window.localStorage, NO_CONTAR, null);
  if (guardado(window.localStorage, NO_CONTAR)) return false;
  return /(^|\.)digitalamenities\.com\.ar$/.test(window.location.hostname);
}

function azar(): string {
  try {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  } catch {
    return Math.random().toString(36).slice(2, 14);
  }
}

function sesion(): string {
  const existente = guardado(window.sessionStorage, SESION);
  if (existente) return existente;
  const nueva = sesionEnMemoria || azar();
  sesionEnMemoria = nueva;
  guardar(window.sessionStorage, SESION, nueva);
  return nueva;
}

/** De dónde llegó: se fija una vez por sesión, en la primera página. */
function referente(): string {
  const fijado = guardado(window.sessionStorage, REFERENTE);
  if (fijado !== null) return fijado;

  const params = new URLSearchParams(window.location.search);
  let origen = (params.get("utm_source") || params.get("ref") || "").toLowerCase();
  if (!origen && document.referrer) {
    try {
      origen = new URL(document.referrer).hostname
        .toLowerCase()
        .replace(/^www\./, "")
        // l.instagram.com, lm.facebook.com, m.facebook.com: el mismo origen.
        .replace(/^(l|lm|m)\./, "");
    } catch {
      origen = "";
    }
  }
  const propio = window.location.hostname.replace(/^www\./, "");
  if (origen === propio) origen = "";
  origen = origen.replace(/[^a-z0-9.-]/g, "").slice(0, 60);
  guardar(window.sessionStorage, REFERENTE, origen);
  return origen;
}

function dispositivo(): "celular" | "tablet" | "compu" {
  const ancho = window.innerWidth;
  return ancho < 640 ? "celular" : ancho < 1024 ? "tablet" : "compu";
}

function enviar(tipo: "vista" | "evento", nombre?: string) {
  if (!activa()) return;
  const cuerpo = JSON.stringify({
    t: tipo,
    n: nombre ?? null,
    r: window.location.pathname,
    ref: referente(),
    d: dispositivo(),
    s: sesion()
  });
  try {
    const blob = new Blob([cuerpo], { type: "application/json" });
    if (navigator.sendBeacon?.("/api/v", blob)) return;
  } catch {
    // Probamos con fetch.
  }
  void fetch("/api/v", {
    method: "POST",
    body: cuerpo,
    headers: { "Content-Type": "application/json" },
    keepalive: true
  }).catch(() => undefined);
}

export const medirVista = () => enviar("vista");

/** Nombre en minúsculas y guiones bajos: "contacto_abierto", "wa_qr_descargado". */
export const medir = (nombre: string) => enviar("evento", nombre);
