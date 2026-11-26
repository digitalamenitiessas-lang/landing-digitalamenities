"use client";

import { useState } from "react";

import type { ClubConfig } from "@/data/club";

type ClubFormProps = {
  club: ClubConfig;
  /** Sucursal que venía en el QR, si venía. */
  sucursalInicial: string;
  /** Dónde estaba el QR: mesa, barra, instagram… */
  origen: string;
};

type Alta = {
  codigo: string;
  /** Null cuando la persona ya estaba anotada: ver el comentario en la ruta. */
  nombre: string | null;
  venceEl: string;
  yaCanjeado: boolean;
  vencido: boolean;
  yaEstaba: boolean;
};

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre"
];

const DIAS = Array.from({ length: 31 }, (_, i) => i + 1);

export function ClubForm({ club, sucursalInicial, origen }: ClubFormProps) {
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [cumpleDia, setCumpleDia] = useState("");
  const [cumpleMes, setCumpleMes] = useState("");
  const [barrio, setBarrio] = useState("");
  const [sucursal, setSucursal] = useState(sucursalInicial);
  const [consentimiento, setConsentimiento] = useState(false);
  const [sitio, setSitio] = useState("");

  const [estado, setEstado] = useState<"idle" | "enviando" | "listo">("idle");
  const [error, setError] = useState<string | null>(null);
  const [alta, setAlta] = useState<Alta | null>(null);

  // Solo preguntamos la sucursal si la marca tiene varias y el QR no la trajo.
  const pedirSucursal = club.sucursales.length > 0 && sucursalInicial === "";

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);

    if (nombre.trim().length < 2) {
      setError("Escribí tu nombre.");
      return;
    }

    if (whatsapp.replace(/\D/g, "").length < 8) {
      setError("Revisá el número de WhatsApp.");
      return;
    }

    if (!consentimiento) {
      setError("Necesitamos tu permiso para guardar los datos.");
      return;
    }

    setEstado("enviando");

    try {
      const respuesta = await fetch("/api/club/alta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente: club.slug,
          sucursal,
          origen,
          nombre,
          whatsapp,
          email,
          cumpleDia: cumpleDia ? Number(cumpleDia) : null,
          cumpleMes: cumpleMes ? Number(cumpleMes) : null,
          barrio,
          consentimiento,
          sitio
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error ?? "No pudimos completar el alta.");
        setEstado("idle");
        return;
      }

      setAlta(datos as Alta);
      setEstado("listo");
    } catch {
      setError("No pudimos conectarnos. Probá de nuevo.");
      setEstado("idle");
    }
  }

  if (estado === "listo" && alta) {
    const vence = new Date(alta.venceEl).toLocaleDateString("es-AR", {
      day: "numeric",
      month: "long"
    });

    return (
      <div className="club-exito">
        <p className="club-exito-saludo">
          {alta.yaEstaba
            ? "Ya estabas anotado."
            : `¡Listo${alta.nombre ? `, ${alta.nombre}` : ""}!`}
        </p>

        {alta.yaCanjeado && (
          <>
            <p className="club-exito-codigo club-exito-codigo-usado">{alta.codigo}</p>
            <p className="club-exito-nota">
              Este beneficio ya fue usado. Te seguimos avisando las próximas promos.
            </p>
          </>
        )}

        {!alta.yaCanjeado && alta.vencido && (
          <>
            <p className="club-exito-codigo club-exito-codigo-usado">{alta.codigo}</p>
            <p className="club-exito-nota">
              Este código venció el {vence}. Preguntá en el local por la promo vigente.
            </p>
          </>
        )}

        {!alta.yaCanjeado && !alta.vencido && (
          <>
            <p className="club-exito-bajada">Mostrá este código en el local:</p>
            <p className="club-exito-codigo">{alta.codigo}</p>
            <p className="club-exito-nota">
              Válido hasta el {vence}. Sacale una captura así no lo perdés.
            </p>
          </>
        )}

        <p className="club-letra-chica">{club.condiciones}</p>
      </div>
    );
  }

  return (
    <form className="club-form" onSubmit={enviar} noValidate>
      <div className="club-campo">
        <label htmlFor="club-nombre">Nombre *</label>
        <input
          id="club-nombre"
          name="nombre"
          type="text"
          autoComplete="given-name"
          enterKeyHint="next"
          placeholder="Cómo te llamás"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
      </div>

      <div className="club-campo">
        <label htmlFor="club-whatsapp">WhatsApp *</label>
        <input
          id="club-whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          enterKeyHint="next"
          placeholder="381 123 4567"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
      </div>

      <div className="club-campo">
        <label htmlFor="club-email">
          Email <span>(opcional, para mandarte el código)</span>
        </label>
        <input
          id="club-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="vos@mail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="club-campo">
        <span className="club-label">
          Cumpleaños <span>(opcional)</span>
        </span>
        <div className="club-fila">
          <select
            aria-label="Día de cumpleaños"
            value={cumpleDia}
            onChange={(e) => setCumpleDia(e.target.value)}
          >
            <option value="">Día</option>
            {DIAS.map((dia) => (
              <option key={dia} value={dia}>
                {dia}
              </option>
            ))}
          </select>
          <select
            aria-label="Mes de cumpleaños"
            value={cumpleMes}
            onChange={(e) => setCumpleMes(e.target.value)}
          >
            <option value="">Mes</option>
            {MESES.map((mes, indice) => (
              <option key={mes} value={indice + 1}>
                {mes}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="club-campo">
        <label htmlFor="club-barrio">
          Barrio <span>(opcional)</span>
        </label>
        {club.barrios.length > 0 ? (
          <select id="club-barrio" value={barrio} onChange={(e) => setBarrio(e.target.value)}>
            <option value="">Elegí tu barrio</option>
            {club.barrios.map((nombreBarrio) => (
              <option key={nombreBarrio} value={nombreBarrio}>
                {nombreBarrio}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="club-barrio"
            type="text"
            placeholder="Dónde vivís"
            value={barrio}
            onChange={(e) => setBarrio(e.target.value)}
          />
        )}
      </div>

      {pedirSucursal && (
        <div className="club-campo">
          <label htmlFor="club-sucursal">Sucursal</label>
          <select
            id="club-sucursal"
            value={sucursal}
            onChange={(e) => setSucursal(e.target.value)}
          >
            <option value="">¿En cuál estás?</option>
            {club.sucursales.map((local) => (
              <option key={local.slug} value={local.slug}>
                {local.nombre}
              </option>
            ))}
          </select>
        </div>
      )}

      <label className="club-consentimiento">
        <input
          type="checkbox"
          checked={consentimiento}
          onChange={(e) => setConsentimiento(e.target.checked)}
        />
        <span>
          Acepto que <strong>{club.nombre}</strong> guarde mi nombre y mi contacto para avisarme
          de promociones y beneficios. Puedo pedir que los borren en cualquier momento,
          escribiéndoles o respondiendo cualquiera de sus mensajes.
        </span>
      </label>

      {/* Trampa para bots: fuera de pantalla y fuera del tabulador. */}
      <div className="club-trampa" aria-hidden="true">
        <label htmlFor="club-sitio">No completar</label>
        <input
          id="club-sitio"
          name="sitio"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={sitio}
          onChange={(e) => setSitio(e.target.value)}
        />
      </div>

      {error && (
        <p className="club-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="club-boton" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Un segundo…" : "Quiero mi beneficio"}
      </button>

      <p className="club-letra-chica">{club.condiciones}</p>
    </form>
  );
}
