import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Puerta de la pantalla de canje. Es una clave compartida por local, no un
 * sistema de usuarios: alcanza para que un cliente curioso no entre a marcar
 * códigos, no para auditar quién hizo qué. Si en algún momento hace falta
 * saber qué mozo canjeó cada código —o poder echar a uno sin echar a todos—,
 * hay que pasar a una tabla de sesiones y usuarios de verdad.
 */

/** La sesión caduca sola, verificado en el servidor (no solo en el navegador). */
export const DURACION_SESION_MS = 12 * 60 * 60 * 1000;

export function nombreCookie(cliente: string): string {
  return `club_staff_${cliente.replace(/[^a-z0-9]/gi, "_")}`;
}

/** Permite una clave por marca (CLUB_STAFF_PASSWORD_LA_VIEJA_ESCUELA) y una general. */
export function claveDe(cliente: string): string | undefined {
  const sufijo = cliente.toUpperCase().replace(/[^A-Z0-9]/g, "_");
  const especifica = process.env[`CLUB_STAFF_PASSWORD_${sufijo}`];

  return especifica || process.env.CLUB_STAFF_PASSWORD || undefined;
}

function iguales(a: string, b: string): boolean {
  // Comparamos hashes: longitud fija, sin filtrar el largo de la clave.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();

  return timingSafeEqual(ha, hb);
}

export function claveValida(cliente: string, intento: string): boolean {
  const esperada = claveDe(cliente);

  if (!esperada) {
    return false;
  }

  return iguales(intento, esperada);
}

function firmar(cliente: string, emitidoEn: number, clave: string): string {
  return createHmac("sha256", clave).update(`club:${cliente}:${emitidoEn}`).digest("hex");
}

/**
 * Valor de sesión: momento de emisión + firma. Lleva el timestamp adentro para
 * que la caducidad la controle el servidor; antes el valor era fijo y el
 * maxAge de la cookie era decorativo, así que una cookie copiada servía para
 * siempre y "cerrar sesión" no la invalidaba en ningún otro dispositivo.
 */
export function valorSesion(cliente: string, emitidoEn = Date.now()): string | null {
  const clave = claveDe(cliente);

  if (!clave) {
    return null;
  }

  return `${emitidoEn}.${firmar(cliente, emitidoEn, clave)}`;
}

export function sesionValida(cliente: string, cookie: string | undefined): boolean {
  const clave = claveDe(cliente);

  if (!clave || !cookie) {
    return false;
  }

  const corte = cookie.indexOf(".");

  if (corte === -1) {
    return false;
  }

  const emitidoEn = Number.parseInt(cookie.slice(0, corte), 10);
  const firma = cookie.slice(corte + 1);

  if (!Number.isFinite(emitidoEn) || firma.length !== 64) {
    return false;
  }

  const edad = Date.now() - emitidoEn;

  // Fuera de ventana (vencida, o con fecha futura por reloj manipulado).
  if (edad < 0 || edad > DURACION_SESION_MS) {
    return false;
  }

  return iguales(firma, firmar(cliente, emitidoEn, clave));
}
