"use client";

import qrcode from "qrcode-generator";
import { useState } from "react";

import { Icon } from "@/components/icon";
import { useGuardado } from "@/components/herramientas/use-guardado";
import { medir } from "@/lib/medir";

type Datos = { pais: string; numero: string; mensaje: string; leyenda: string };

const INICIAL: Datos = { pais: "54", numero: "", mensaje: "", leyenda: "Escribinos por WhatsApp" };

const esDatos = (v: unknown): v is Datos => {
  const d = v as Datos;
  return !!d && ["pais", "numero", "mensaje", "leyenda"].every((k) => typeof d[k as keyof Datos] === "string");
};

/**
 * Número argentino a formato internacional de WhatsApp (549 + 10 dígitos).
 * Acepta lo que la gente escribe: con 0 y 15 ("0381 15 412-3456"), con +54,
 * con espacios o guiones. Devuelve null si no quedan 10 dígitos.
 */
export function numeroArgentino(texto: string): string | null {
  let d = texto.replace(/\D/g, "");
  if (d.startsWith("549")) d = d.slice(3);
  else if (d.startsWith("54")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  // El 15 va después del código de área, que tiene 2, 3 o 4 dígitos.
  if (d.length === 12) {
    for (const p of [2, 3, 4]) {
      if (d.slice(p, p + 2) === "15") {
        d = d.slice(0, p) + d.slice(p + 2);
        break;
      }
    }
  }
  return d.length === 10 ? `549${d}` : null;
}

export function armarLink(pais: string, numero: string, mensaje: string): string | null {
  const codigo = pais.replace(/\D/g, "");
  let telefono: string | null;
  if (codigo === "54") {
    telefono = numeroArgentino(numero);
  } else {
    const d = numero.replace(/\D/g, "");
    telefono = codigo && d.length >= 6 ? `${codigo}${d.startsWith(codigo) ? d.slice(codigo.length) : d}` : null;
  }
  if (!telefono) return null;
  const texto = mensaje.trim();
  return `https://wa.me/${telefono}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

const MARGEN = 4; // módulos de borde blanco que pide el estándar

function matrizQr(texto: string) {
  // El link ya viene codificado con %XX: es todo ASCII, así que el modo Byte
  // por defecto de la librería alcanza.
  const qr = qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) d += `M${x + MARGEN} ${y + MARGEN}h1v1h-1z`;
    }
  }
  return { n, d };
}

function descargar(nombre: string, url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const PAISES = [
  { codigo: "54", nombre: "Argentina (+54)" },
  { codigo: "598", nombre: "Uruguay (+598)" },
  { codigo: "56", nombre: "Chile (+56)" },
  { codigo: "595", nombre: "Paraguay (+595)" },
  { codigo: "591", nombre: "Bolivia (+591)" },
  { codigo: "55", nombre: "Brasil (+55)" },
  { codigo: "51", nombre: "Perú (+51)" },
  { codigo: "57", nombre: "Colombia (+57)" },
  { codigo: "52", nombre: "México (+52)" },
  { codigo: "34", nombre: "España (+34)" },
  { codigo: "1", nombre: "Estados Unidos (+1)" }
];

export function LinkWhatsApp() {
  const [datos, setDatos, cargado] = useGuardado("da:link-whatsapp", INICIAL, esDatos);
  const [copiado, setCopiado] = useState(false);
  const { pais, numero, mensaje, leyenda } = datos;

  const link = armarLink(pais, numero, mensaje);
  const qr = link ? matrizQr(link) : null;
  const lado = qr ? qr.n + MARGEN * 2 : 0;
  const mostrarError = numero.replace(/\D/g, "").length >= 6 && !link;

  const cambiar = (campo: keyof Datos, valor: string) => setDatos((d) => ({ ...d, [campo]: valor }));

  const copiar = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      medir("wa_link_copiado");
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  const svgParaDescargar = () => {
    if (!qr) return "";
    const pie = leyenda.trim();
    const alto = lado + (pie ? 6 : 0);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${alto}" width="${lado * 16}" height="${alto * 16}" shape-rendering="crispEdges">
<rect width="${lado}" height="${alto}" fill="#fff"/>
<path d="${qr.d}" fill="#000"/>${
      pie
        ? `\n<text x="${lado / 2}" y="${lado + 2.2}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="2.4" fill="#000">${pie
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")}</text>`
        : ""
    }
</svg>`;
  };

  const descargarSvg = () => {
    const blob = new Blob([svgParaDescargar()], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    descargar("qr-whatsapp.svg", url);
    medir("wa_qr_descargado");
    URL.revokeObjectURL(url);
  };

  const descargarPng = () => {
    if (!qr) return;
    const celda = Math.max(8, Math.floor(1200 / lado));
    const pie = leyenda.trim();
    const altoPie = pie ? celda * 6 : 0;
    const canvas = document.createElement("canvas");
    canvas.width = lado * celda;
    canvas.height = lado * celda + altoPie;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    ctx.fill(new Path2D(qr.d.replace(/[\d.]+/g, (m) => String(Number(m) * celda))));
    if (pie) {
      const familia = getComputedStyle(document.body).fontFamily;
      ctx.font = `500 ${Math.round(celda * 2.4)}px ${familia}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pie, canvas.width / 2, lado * celda + altoPie / 2 - celda);
    }
    descargar("qr-whatsapp.png", canvas.toDataURL("image/png"));
    medir("wa_qr_descargado");
  };

  return (
    <div className={`wa${cargado ? "" : " is-cargando"}`}>
      <form className="wa-form" onSubmit={(ev) => ev.preventDefault()}>
        <div className="campo">
          <label htmlFor="wa-pais">País</label>
          <select id="wa-pais" value={pais} onChange={(ev) => cambiar("pais", ev.target.value)}>
            {PAISES.map((p) => (
              <option key={p.codigo} value={p.codigo}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="campo">
          <label htmlFor="wa-numero">Número de WhatsApp</label>
          <input
            id="wa-numero"
            type="tel"
            inputMode="tel"
            value={numero}
            placeholder={pais === "54" ? "381 412-3456" : "Número sin el código de país"}
            onChange={(ev) => cambiar("numero", ev.target.value.slice(0, 24))}
            aria-invalid={mostrarError || undefined}
            aria-describedby="wa-numero-ayuda"
            autoComplete="tel-national"
          />
          <p id="wa-numero-ayuda" className={`campo-ayuda${mostrarError ? " is-error" : ""}`}>
            {mostrarError
              ? pais === "54"
                ? "Revisá el número: con el código de área tienen que ser 10 dígitos (sin el 0 ni el 15)."
                : "Revisá el número: parece incompleto."
              : pais === "54"
                ? "Con el código de área. Podés escribirlo con 0 y 15, se acomoda solo."
                : "Sin el código de país."}
          </p>
        </div>

        <div className="campo">
          <label htmlFor="wa-mensaje">Mensaje (opcional)</label>
          <textarea
            id="wa-mensaje"
            rows={3}
            value={mensaje}
            placeholder="Hola, quiero hacer un pedido"
            onChange={(ev) => cambiar("mensaje", ev.target.value.slice(0, 500))}
          />
          <p className="campo-ayuda">Es el texto que le aparece escrito a quien toca el link. Lo puede cambiar antes de mandarlo.</p>
        </div>

        <div className="campo">
          <label htmlFor="wa-leyenda">Texto debajo del QR (opcional)</label>
          <input
            id="wa-leyenda"
            type="text"
            value={leyenda}
            onChange={(ev) => cambiar("leyenda", ev.target.value.slice(0, 40))}
          />
          <p className="campo-ayuda">Sale en la imagen que descargás, para imprimir.</p>
        </div>
      </form>

      <div className="wa-resultado" aria-live="polite">
        {link && qr ? (
          <>
            <div className="wa-qr">
              <svg
                viewBox={`0 0 ${lado} ${lado}`}
                role="img"
                aria-label="Código QR del link de WhatsApp"
                shapeRendering="crispEdges"
              >
                <rect width={lado} height={lado} fill="#fff" />
                <path d={qr.d} fill="#000" />
              </svg>
              {leyenda.trim() ? <p className="wa-qr-leyenda">{leyenda.trim()}</p> : null}
            </div>

            <div className="wa-link">
              <p className="label">Tu link</p>
              <p className="wa-link-texto">{link}</p>
            </div>

            <div className="wa-acciones">
              <button type="button" className="button button-primary" onClick={copiar}>
                {copiado ? "Link copiado" : "Copiar link"}
              </button>
              <a
                className="button button-secondary"
                href={link}
                target="_blank"
                rel="noreferrer"
                onClick={() => medir("wa_link_probado")}
              >
                Probarlo
                <Icon name="arrow-up-right" size={16} />
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
              <button type="button" className="button button-secondary" onClick={descargarPng}>
                Descargar QR (PNG)
              </button>
              <button type="button" className="link-arrow" onClick={descargarSvg}>
                Descargar QR en SVG, para imprenta
              </button>
            </div>
          </>
        ) : (
          <p className="wa-vacio">Escribí el número y acá aparecen el link y el código QR.</p>
        )}
      </div>
    </div>
  );
}
