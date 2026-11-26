import { NextResponse, type NextRequest } from "next/server";

import { obtenerClub } from "@/data/club";
import {
  claveDe,
  claveValida,
  DURACION_SESION_MS,
  nombreCookie,
  valorSesion
} from "@/lib/club-auth";
import { identificarCliente, superaLimite } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  let crudo: Record<string, unknown>;

  try {
    crudo = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const slug = typeof crudo.cliente === "string" ? crudo.cliente.slice(0, 60) : "";
  const club = obtenerClub(slug);

  if (!club) {
    return NextResponse.json({ error: "Club inexistente" }, { status: 404 });
  }

  if (!claveDe(club.slug)) {
    return NextResponse.json(
      { error: "Falta configurar CLUB_STAFF_PASSWORD en el servidor" },
      { status: 503 }
    );
  }

  // Contra fuerza bruta: 8 intentos por minuto por IP.
  if (superaLimite(`club-acceso:${identificarCliente(req)}`, 8, 60_000)) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá un minuto." }, { status: 429 });
  }

  const clave = typeof crudo.clave === "string" ? crudo.clave : "";

  if (!claveValida(club.slug, clave)) {
    return NextResponse.json({ error: "Clave incorrecta" }, { status: 401 });
  }

  const valor = valorSesion(club.slug);

  if (!valor) {
    return NextResponse.json({ error: "No se pudo abrir la sesión" }, { status: 503 });
  }

  const respuesta = NextResponse.json({ ok: true });

  respuesta.cookies.set(nombreCookie(club.slug), valor, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    // path "/" y no "/club": la pantalla vive en /club/... pero las llamadas
    // van a /api/club/..., que no es descendiente de /club.
    path: "/",
    maxAge: Math.floor(DURACION_SESION_MS / 1000)
  });

  return respuesta;
}

export async function DELETE(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("cliente") ?? "";
  const club = obtenerClub(slug);

  if (!club) {
    return NextResponse.json({ error: "Club inexistente" }, { status: 404 });
  }

  const respuesta = NextResponse.json({ ok: true });

  respuesta.cookies.set(nombreCookie(club.slug), "", { path: "/", maxAge: 0 });

  return respuesta;
}
