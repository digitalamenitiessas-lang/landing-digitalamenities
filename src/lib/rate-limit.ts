import type { NextRequest } from "next/server";

/**
 * Ventana deslizante en memoria. En serverless la memoria es por instancia,
 * así que esto frena el spam torpe y los clicks repetidos, no un ataque
 * distribuido. Para eso haría falta un store compartido (Upstash, Vercel KV).
 */
const registros = new Map<string, number[]>();
const MAX_CLAVES = 5000;

/**
 * Identifica a quien hace el pedido.
 *
 * Importante: `x-forwarded-for` lo puede escribir el propio cliente si no hay
 * un proxy que lo pise. Por eso primero miramos las cabeceras que pone la
 * plataforma (Vercel), que el cliente no puede falsificar, y recién después
 * caemos a x-forwarded-for. Detrás de un proxy que no normalice esa cabecera,
 * el límite sigue siendo evadible: no lo uses como única defensa.
 */
export function identificarCliente(req: NextRequest): string {
  const dePlataforma =
    req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip");

  if (dePlataforma) {
    return dePlataforma.split(",")[0].trim();
  }

  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconocido";
}

/**
 * Antes vaciábamos el mapa entero al pasar el tope de claves, y eso era un
 * reset gratis: llenándolo con claves basura se borraba el contador de los
 * intentos de clave del salón. Ahora sacamos solo lo que ya venció.
 */
function podar(ahora: number, ventanaMs: number): void {
  for (const [clave, marcas] of registros) {
    const vivas = marcas.filter((marca) => ahora - marca < ventanaMs);

    if (vivas.length === 0) {
      registros.delete(clave);
    } else {
      registros.set(clave, vivas);
    }
  }
}

export function superaLimite(clave: string, maximo: number, ventanaMs: number): boolean {
  const ahora = Date.now();
  const previos = (registros.get(clave) ?? []).filter((marca) => ahora - marca < ventanaMs);

  if (previos.length >= maximo) {
    registros.set(clave, previos);
    return true;
  }

  previos.push(ahora);
  registros.set(clave, previos);

  if (registros.size > MAX_CLAVES) {
    podar(ahora, ventanaMs);
  }

  return false;
}
