import { randomInt } from "node:crypto";

import { getSql } from "@/lib/db";

// Sin I, O, 0 ni 1: el código se dicta en voz alta y se tipea en el salón.
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LARGO_CODIGO = 4;
const INTENTOS_CODIGO = 8;

export type Miembro = {
  nombre: string;
  codigo: string;
  /** Email guardado en el alta original, no el que venga en un request nuevo. */
  email: string | null;
  venceEl: Date;
  canjeadoEl: Date | null;
  canjeadoPor: string | null;
  sucursal: string | null;
};

export type AltaDatos = {
  cliente: string;
  sucursal: string | null;
  origen: string | null;
  nombre: string;
  whatsapp: string;
  email: string | null;
  cumpleDia: number | null;
  cumpleMes: number | null;
  barrio: string | null;
  prefijoCodigo: string;
  vigenciaDias: number;
};

export type AltaResultado = {
  miembro: Miembro;
  /** true si ya estaba anotado y le devolvimos el código que tenía. */
  yaEstaba: boolean;
};

function generarCodigo(prefijo: string): string {
  let cuerpo = "";

  for (let i = 0; i < LARGO_CODIGO; i += 1) {
    cuerpo += ALFABETO[randomInt(ALFABETO.length)];
  }

  return `${prefijo}-${cuerpo}`;
}

/**
 * Lleva el número a los 10 dígitos nacionales (área + abonado), que es la
 * forma canónica en Argentina. Sin esto, la misma persona escribiendo
 * "+54 9 381 555-1234" y "3815551234" se lleva dos códigos distintos, que es
 * exactamente el agujero por el que se farmean descuentos.
 *
 * Contempla: +54, 00 54, el 9 de celular, el 0 de larga distancia y el 15.
 * Un número que no entra en ninguna de esas formas se devuelve completo: antes
 * lo recortábamos a 10 dígitos y un número extranjero podía quedar igual al de
 * otra persona, mezclando dos identidades en la misma fila.
 */
export function normalizarWhatsapp(valor: string): string {
  let digitos = valor.replace(/\D/g, "");

  if (digitos.startsWith("00")) {
    digitos = digitos.slice(2);
  }

  if (digitos.startsWith("54")) {
    digitos = digitos.slice(2);
  }

  // El 9 de celular solo aplica en formato internacional: 9 + 10 dígitos.
  if (digitos.length === 11 && digitos.startsWith("9")) {
    digitos = digitos.slice(1);
  }

  if (digitos.startsWith("0")) {
    digitos = digitos.slice(1);
  }

  // El 15 va después del código de área, que puede tener 2, 3 o 4 dígitos.
  // Un número nacional válido tiene 10: si quedan 12, el 15 sobra.
  if (digitos.length === 12) {
    for (const corte of [2, 3, 4]) {
      if (digitos.slice(corte, corte + 2) === "15") {
        digitos = digitos.slice(0, corte) + digitos.slice(corte + 2);
        break;
      }
    }
  }

  // Toda forma argentina válida ya aterrizó en 10 dígitos. Lo que quede más
  // largo no es argentino: se guarda tal cual para que no colisione.
  return digitos;
}

export function formatearCodigo(valor: string): string {
  return valor.trim().toUpperCase().replace(/\s+/g, "");
}

type Fila = {
  nombre: string;
  codigo: string;
  email: string | null;
  vence_el: Date;
  canjeado_el: Date | null;
  canjeado_por: string | null;
  sucursal: string | null;
};

function aMiembro(fila: Fila): Miembro {
  return {
    nombre: fila.nombre,
    codigo: fila.codigo,
    email: fila.email,
    venceEl: fila.vence_el,
    canjeadoEl: fila.canjeado_el,
    canjeadoPor: fila.canjeado_por,
    sucursal: fila.sucursal
  };
}

export async function altaMiembro(datos: AltaDatos): Promise<AltaResultado | null> {
  const sql = getSql();

  if (!sql) {
    return null;
  }

  const existentes = await sql<Fila[]>`
    select nombre, codigo, email, vence_el, canjeado_el, canjeado_por, sucursal
    from club_miembros
    where cliente = ${datos.cliente} and whatsapp = ${datos.whatsapp}
    limit 1
  `;

  if (existentes.length > 0) {
    return { miembro: aMiembro(existentes[0]), yaEstaba: true };
  }

  const venceEl = new Date(Date.now() + datos.vigenciaDias * 24 * 60 * 60 * 1000);

  // Reintentamos solo ante choque de código. Cualquier otro error sube.
  for (let intento = 0; intento < INTENTOS_CODIGO; intento += 1) {
    const codigo = generarCodigo(datos.prefijoCodigo);

    try {
      const [fila] = await sql<Fila[]>`
        insert into club_miembros
          (cliente, sucursal, origen, nombre, whatsapp, email,
           cumple_dia, cumple_mes, barrio, codigo, vence_el, consintio_el)
        values
          (${datos.cliente}, ${datos.sucursal}, ${datos.origen}, ${datos.nombre},
           ${datos.whatsapp}, ${datos.email}, ${datos.cumpleDia}, ${datos.cumpleMes},
           ${datos.barrio}, ${codigo}, ${venceEl}, now())
        returning nombre, codigo, email, vence_el, canjeado_el, canjeado_por, sucursal
      `;

      return { miembro: aMiembro(fila), yaEstaba: false };
    } catch (error) {
      const codigoError = (error as { code?: string }).code;
      const restriccion = (error as { constraint_name?: string }).constraint_name;

      // 23505 = unique_violation.
      if (codigoError !== "23505") {
        throw error;
      }

      // Carrera: alguien dio de alta el mismo WhatsApp entre el select y el
      // insert. Devolvemos el que quedó grabado.
      if (restriccion === "club_miembros_whatsapp_idx") {
        const [fila] = await sql<Fila[]>`
          select nombre, codigo, email, vence_el, canjeado_el, canjeado_por, sucursal
          from club_miembros
          where cliente = ${datos.cliente} and whatsapp = ${datos.whatsapp}
          limit 1
        `;

        if (fila) {
          return { miembro: aMiembro(fila), yaEstaba: true };
        }
      }

      // Si no, chocó el código: probamos con otro.
    }
  }

  throw new Error("No se pudo generar un código libre después de varios intentos");
}

export async function buscarPorCodigo(cliente: string, codigo: string): Promise<Miembro | null> {
  const sql = getSql();

  if (!sql) {
    return null;
  }

  const [fila] = await sql<Fila[]>`
    select nombre, codigo, email, vence_el, canjeado_el, canjeado_por, sucursal
    from club_miembros
    where cliente = ${cliente} and codigo = ${codigo}
    limit 1
  `;

  return fila ? aMiembro(fila) : null;
}

export type CanjeResultado =
  | { estado: "ok"; miembro: Miembro }
  | { estado: "no-existe" }
  | { estado: "ya-canjeado"; miembro: Miembro }
  | { estado: "vencido"; miembro: Miembro };

/**
 * Marca el código como usado. El update condicional hace que dos mozos
 * canjeando el mismo código a la vez no puedan descontarlo dos veces: el
 * segundo no encuentra filas para actualizar.
 */
export async function canjearCodigo(
  cliente: string,
  codigo: string,
  quien: string | null
): Promise<CanjeResultado | null> {
  const sql = getSql();

  if (!sql) {
    return null;
  }

  const [fila] = await sql<Fila[]>`
    update club_miembros
    set canjeado_el = now(), canjeado_por = ${quien}
    where cliente = ${cliente}
      and codigo = ${codigo}
      and canjeado_el is null
      and vence_el > now()
    returning nombre, codigo, email, vence_el, canjeado_el, canjeado_por, sucursal
  `;

  if (fila) {
    return { estado: "ok", miembro: aMiembro(fila) };
  }

  const miembro = await buscarPorCodigo(cliente, codigo);

  if (!miembro) {
    return { estado: "no-existe" };
  }

  if (miembro.canjeadoEl) {
    return { estado: "ya-canjeado", miembro };
  }

  return { estado: "vencido", miembro };
}
