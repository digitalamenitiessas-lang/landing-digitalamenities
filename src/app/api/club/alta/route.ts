import { Resend } from "resend";
import type { NextRequest } from "next/server";

import { obtenerClub, type ClubConfig } from "@/data/club";
import { altaMiembro, normalizarWhatsapp, type Miembro } from "@/lib/club-store";
import { identificarCliente, superaLimite } from "@/lib/rate-limit";

const LARGOS = {
  nombre: 80,
  whatsapp: 25,
  email: 254,
  barrio: 60,
  sucursal: 40,
  origen: 40
} as const;

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function texto(valor: unknown, maximo: number): string {
  return typeof valor === "string" ? valor.trim().slice(0, maximo) : "";
}

function entero(valor: unknown, min: number, max: number): number | null {
  const numero = typeof valor === "number" ? valor : Number.parseInt(String(valor ?? ""), 10);

  if (!Number.isInteger(numero) || numero < min || numero > max) {
    return null;
  }

  return numero;
}

function escapar(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function emailBienvenida(club: ClubConfig, miembro: Miembro): string {
  const vence = miembro.venceEl.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long"
  });

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Tu código de ${escapar(club.nombre)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 20px;">
    <tr><td>
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
        <tr><td style="background:${escapar(club.acento)};padding:26px 32px;">
          <p style="margin:0;color:rgba(255,255,255,0.6);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.12em;">${escapar(club.nombre)}</p>
          <h1 style="margin:6px 0 0;color:${escapar(club.acentoTexto)};font-size:1.3rem;">¡Hola, ${escapar(miembro.nombre)}!</h1>
        </td></tr>
        <tr><td style="padding:28px 32px;text-align:center;">
          <p style="color:#3f3f3f;line-height:1.7;margin:0 0 18px;">Este es tu código. Mostralo en el local para usar tu beneficio:</p>
          <p style="margin:0;font-size:2.1rem;font-weight:700;letter-spacing:0.12em;color:#000;">${escapar(miembro.codigo)}</p>
          <p style="color:#777;font-size:0.86rem;margin:18px 0 0;">Válido hasta el ${escapar(vence)}.</p>
        </td></tr>
        <tr><td style="padding:16px 32px;border-top:1px solid #f0f0f0;background:#fafafa;">
          <p style="margin:0 0 8px;color:#999;font-size:0.76rem;">${escapar(club.condiciones)}</p>
          <p style="margin:0;color:#999;font-size:0.76rem;">Tus datos los guarda ${escapar(club.nombre)} para avisarte de promociones. Si querés que los borremos, respondé este mail y listo.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function POST(req: NextRequest) {
  let crudo: Record<string, unknown>;

  try {
    crudo = await req.json();
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const club = obtenerClub(texto(crudo.cliente, 60));

  if (!club) {
    return Response.json({ error: "Club inexistente" }, { status: 404 });
  }

  // Campo trampa: invisible para las personas, irresistible para los bots.
  if (texto(crudo.sitio, 100) !== "") {
    return Response.json({ error: "No se pudo procesar" }, { status: 400 });
  }

  // En un bar todas las mesas comparten el WiFi, así que el límite por IP
  // tiene que ser generoso o la sexta persona de la mesa se come un 429.
  // El freno fino va más abajo, por teléfono.
  if (superaLimite(`club-alta-ip:${identificarCliente(req)}`, 30, 60_000)) {
    return Response.json({ error: "Demasiados intentos. Probá en un minuto." }, { status: 429 });
  }

  if (crudo.consentimiento !== true) {
    return Response.json({ error: "Falta aceptar el uso de datos" }, { status: 400 });
  }

  const nombre = texto(crudo.nombre, LARGOS.nombre);
  const whatsapp = normalizarWhatsapp(texto(crudo.whatsapp, LARGOS.whatsapp));
  const email = texto(crudo.email, LARGOS.email).toLowerCase();
  const barrio = texto(crudo.barrio, LARGOS.barrio);
  const sucursalPedida = texto(crudo.sucursal, LARGOS.sucursal);

  if (nombre.length < 2) {
    return Response.json({ error: "Falta el nombre" }, { status: 400 });
  }

  // Un número argentino queda en 10 dígitos; uno extranjero se guarda entero,
  // así que el techo es el de E.164.
  if (whatsapp.length < 8 || whatsapp.length > 15) {
    return Response.json({ error: "El WhatsApp no parece válido" }, { status: 400 });
  }

  if (email && !PATRON_EMAIL.test(email)) {
    return Response.json({ error: "El email no parece válido" }, { status: 400 });
  }

  // Si la marca definió una lista cerrada, no aceptamos nada fuera de ella.
  if (club.barrios.length > 0 && barrio && !club.barrios.includes(barrio)) {
    return Response.json({ error: "Barrio inválido" }, { status: 400 });
  }

  // Por teléfono: frena a quien prueba números ajenos uno atrás del otro para
  // ver cuáles están anotados.
  if (superaLimite(`club-alta-tel:${club.slug}:${whatsapp}`, 3, 60_000)) {
    return Response.json({ error: "Demasiados intentos. Probá en un minuto." }, { status: 429 });
  }

  const sucursal =
    club.sucursales.length > 0
      ? (club.sucursales.find((s) => s.slug === sucursalPedida)?.slug ?? null)
      : sucursalPedida || null;

  try {
    const resultado = await altaMiembro({
      cliente: club.slug,
      sucursal,
      origen: texto(crudo.origen, LARGOS.origen) || null,
      nombre,
      whatsapp,
      email: email || null,
      cumpleDia: entero(crudo.cumpleDia, 1, 31),
      cumpleMes: entero(crudo.cumpleMes, 1, 12),
      barrio: barrio || null,
      prefijoCodigo: club.prefijoCodigo,
      vigenciaDias: club.vigenciaDias
    });

    if (!resultado) {
      return Response.json({ error: "El club todavía no está configurado" }, { status: 503 });
    }

    const { miembro, yaEstaba } = resultado;
    const vencido = miembro.venceEl.getTime() < Date.now();

    // El mail se manda SOLO en un alta nueva y SOLO a la dirección recién
    // escrita. Si la persona ya estaba, el destinatario sería el del request y
    // no el de la fila: alcanzaría con conocer un teléfono ajeno para hacerse
    // enviar el código de esa persona, y de paso el endpoint quedaría como
    // relay para mandar mails con la marca del cliente a donde sea.
    const apiKey = process.env.RESEND_API_KEY;

    if (!yaEstaba && email && apiKey) {
      try {
        await new Resend(apiKey).emails.send({
          from: process.env.FROM_EMAIL ?? "Digital Amenities <onboarding@resend.dev>",
          to: email,
          subject: `Tu código de ${club.nombre}: ${miembro.codigo}`,
          html: emailBienvenida(club, miembro)
        });
      } catch {
        // Sin el objeto de error: puede traer la dirección del destinatario.
        console.error("[club] no se pudo enviar el mail de bienvenida");
      }
    }

    // Con yaEstaba no devolvemos el nombre: este endpoint es público y
    // cualquiera puede mandar el teléfono de otra persona. El código sí vuelve
    // para que quien se reanota pueda recuperarlo, pero sin el nombre no sirve
    // para presentarse como el titular: la pantalla del salón muestra a quién
    // pertenece el código y ahí se corta.
    return Response.json({
      codigo: miembro.codigo,
      nombre: yaEstaba ? null : miembro.nombre,
      venceEl: miembro.venceEl.toISOString(),
      yaCanjeado: miembro.canjeadoEl !== null,
      vencido,
      yaEstaba
    });
  } catch (error) {
    // Sin volcar el error entero: postgres.js incluye valores de la fila en
    // el campo `detail`, y eso serían datos personales en los logs.
    console.error("[club] alta fallida:", error instanceof Error ? error.message : "desconocido");
    return Response.json({ error: "No se pudo completar el alta" }, { status: 500 });
  }
}
