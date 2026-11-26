import type { NextRequest } from "next/server";

import { obtenerClub } from "@/data/club";
import { nombreCookie, sesionValida } from "@/lib/club-auth";
import { buscarPorCodigo, canjearCodigo, formatearCodigo, type Miembro } from "@/lib/club-store";
import { identificarCliente, superaLimite } from "@/lib/rate-limit";

function serializar(miembro: Miembro) {
  return {
    nombre: miembro.nombre,
    codigo: miembro.codigo,
    sucursal: miembro.sucursal,
    venceEl: miembro.venceEl.toISOString(),
    canjeadoEl: miembro.canjeadoEl ? miembro.canjeadoEl.toISOString() : null,
    canjeadoPor: miembro.canjeadoPor
  };
}

export async function POST(req: NextRequest) {
  let crudo: Record<string, unknown>;

  try {
    crudo = await req.json();
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const slug = typeof crudo.cliente === "string" ? crudo.cliente.slice(0, 60) : "";
  const club = obtenerClub(slug);

  if (!club) {
    return Response.json({ error: "Club inexistente" }, { status: 404 });
  }

  const cookie = req.cookies.get(nombreCookie(club.slug))?.value;

  if (!sesionValida(club.slug, cookie)) {
    return Response.json({ error: "Sesión vencida" }, { status: 401 });
  }

  // Evita que alguien con la clave pruebe códigos al azar a gran velocidad.
  if (superaLimite(`club-canje:${identificarCliente(req)}`, 40, 60_000)) {
    return Response.json({ error: "Demasiadas consultas seguidas." }, { status: 429 });
  }

  const codigo = formatearCodigo(typeof crudo.codigo === "string" ? crudo.codigo : "");

  if (codigo.length < 4 || codigo.length > 20) {
    return Response.json({ error: "Código inválido" }, { status: 400 });
  }

  const quien = typeof crudo.quien === "string" ? crudo.quien.trim().slice(0, 40) || null : null;

  try {
    if (crudo.accion === "canjear") {
      const resultado = await canjearCodigo(club.slug, codigo, quien);

      if (!resultado) {
        return Response.json({ error: "El club todavía no está configurado" }, { status: 503 });
      }

      if (resultado.estado === "no-existe") {
        return Response.json({ estado: "no-existe" });
      }

      return Response.json({ estado: resultado.estado, miembro: serializar(resultado.miembro) });
    }

    const miembro = await buscarPorCodigo(club.slug, codigo);

    if (miembro === null) {
      // null también sale cuando no hay base configurada; distinguimos por env.
      if (!process.env.DATABASE_URL) {
        return Response.json({ error: "El club todavía no está configurado" }, { status: 503 });
      }

      return Response.json({ estado: "no-existe" });
    }

    const vencido = miembro.venceEl.getTime() < Date.now();

    return Response.json({
      estado: miembro.canjeadoEl ? "ya-canjeado" : vencido ? "vencido" : "disponible",
      miembro: serializar(miembro)
    });
  } catch (error) {
    console.error("[club] canje fallido:", error instanceof Error ? error.message : "desconocido");
    return Response.json({ error: "No se pudo consultar el código" }, { status: 500 });
  }
}
