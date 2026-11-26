"use client";

import { useRef, useState } from "react";

import type { ClubConfig } from "@/data/club";

type ClubValidarProps = {
  club: ClubConfig;
  autorizadoInicial: boolean;
};

type MiembroVista = {
  nombre: string;
  codigo: string;
  sucursal: string | null;
  venceEl: string;
  canjeadoEl: string | null;
  canjeadoPor: string | null;
};

type Consulta =
  | { estado: "disponible"; miembro: MiembroVista }
  | { estado: "ya-canjeado"; miembro: MiembroVista }
  | { estado: "vencido"; miembro: MiembroVista }
  | { estado: "ok"; miembro: MiembroVista }
  | { estado: "no-existe" };

function fecha(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "long" });
}

export function ClubValidar({ club, autorizadoInicial }: ClubValidarProps) {
  const [autorizado, setAutorizado] = useState(autorizadoInicial);
  const [clave, setClave] = useState("");
  const [codigo, setCodigo] = useState("");
  const [quien, setQuien] = useState("");
  const [consulta, setConsulta] = useState<Consulta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  // Secuencia para descartar respuestas que llegan fuera de orden.
  const pedidoActual = useRef(0);

  async function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    setError(null);
    setCargando(true);

    try {
      const respuesta = await fetch("/api/club/acceso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cliente: club.slug, clave })
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json();
        setError(datos.error ?? "No pudimos validar la clave.");
        return;
      }

      setClave("");
      setAutorizado(true);
    } catch {
      setError("No pudimos conectarnos.");
    } finally {
      setCargando(false);
    }
  }

  async function salir() {
    await fetch(`/api/club/acceso?cliente=${encodeURIComponent(club.slug)}`, { method: "DELETE" });
    setAutorizado(false);
    setConsulta(null);
    setCodigo("");
  }

  /**
   * El código va explícito y no se lee del estado: si el mozo toca el input
   * entre "Buscar" y "Confirmar canje", el canje tiene que irse contra el
   * código que está viendo en la tarjeta, no contra lo que quedó tipeado.
   */
  async function pedir(accion: "buscar" | "canjear", codigoUsado: string) {
    const mio = ++pedidoActual.current;

    setError(null);
    setCargando(true);

    try {
      const respuesta = await fetch("/api/club/canje", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cliente: club.slug, codigo: codigoUsado, accion, quien })
      });

      const datos = await respuesta.json();

      // Llegó tarde: ya hay un pedido más nuevo en curso.
      if (mio !== pedidoActual.current) {
        return;
      }

      if (respuesta.status === 401) {
        setAutorizado(false);
        setError("La sesión venció. Volvé a entrar.");
        return;
      }

      if (!respuesta.ok) {
        setError(datos.error ?? "No pudimos consultar el código.");
        return;
      }

      setConsulta(datos as Consulta);
    } catch {
      if (mio === pedidoActual.current) {
        setError("No pudimos conectarnos.");
      }
    } finally {
      if (mio === pedidoActual.current) {
        setCargando(false);
      }
    }
  }

  if (!autorizado) {
    return (
      <form className="club-form" onSubmit={entrar}>
        <div className="club-campo">
          <label htmlFor="club-clave">Clave del local</label>
          <input
            id="club-clave"
            type="password"
            autoComplete="current-password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
          />
        </div>

        {error && (
          <p className="club-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="club-boton" disabled={cargando}>
          {cargando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    );
  }

  return (
    <div className="club-form">
      <div className="club-campo">
        <label htmlFor="club-codigo">Código del cliente</label>
        <input
          id="club-codigo"
          type="text"
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          placeholder={`${club.prefijoCodigo}-XXXX`}
          className="club-input-codigo"
          value={codigo}
          disabled={cargando}
          onChange={(e) => {
            setCodigo(e.target.value.toUpperCase());
            setConsulta(null);
          }}
        />
      </div>

      <div className="club-campo">
        <label htmlFor="club-quien">
          Quién atiende <span>(opcional)</span>
        </label>
        <input
          id="club-quien"
          type="text"
          autoComplete="off"
          placeholder="Nombre"
          value={quien}
          onChange={(e) => setQuien(e.target.value)}
        />
      </div>

      {error && (
        <p className="club-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        className="club-boton"
        onClick={() => pedir("buscar", codigo)}
        disabled={cargando || codigo.trim().length < 4}
      >
        {cargando ? "Buscando…" : "Buscar código"}
      </button>

      {consulta && (
        <div className={`club-resultado club-resultado-${consulta.estado}`} role="status">
          {consulta.estado === "no-existe" && <p>Ese código no existe.</p>}

          {consulta.estado === "disponible" && (
            <>
              <p className="club-resultado-nombre">{consulta.miembro.nombre}</p>
              <p>Beneficio disponible. Vence el {fecha(consulta.miembro.venceEl)}.</p>
              <button
                type="button"
                className="club-boton club-boton-confirmar"
                onClick={() => pedir("canjear", consulta.miembro.codigo)}
                disabled={cargando}
              >
                Confirmar canje
              </button>
            </>
          )}

          {consulta.estado === "ok" && (
            <>
              <p className="club-resultado-nombre">Canjeado ✓</p>
              <p>
                {consulta.miembro.nombre}
                {consulta.miembro.canjeadoPor ? ` · atendió ${consulta.miembro.canjeadoPor}` : ""}
              </p>
            </>
          )}

          {consulta.estado === "ya-canjeado" && (
            <>
              <p className="club-resultado-nombre">Ya fue usado</p>
              <p>
                {consulta.miembro.nombre}
                {consulta.miembro.canjeadoEl
                  ? ` · el ${fecha(consulta.miembro.canjeadoEl)}`
                  : ""}
                {consulta.miembro.canjeadoPor ? ` por ${consulta.miembro.canjeadoPor}` : ""}
              </p>
            </>
          )}

          {consulta.estado === "vencido" && (
            <>
              <p className="club-resultado-nombre">Vencido</p>
              <p>
                {consulta.miembro.nombre} · venció el {fecha(consulta.miembro.venceEl)}
              </p>
            </>
          )}
        </div>
      )}

      <button type="button" className="club-salir" onClick={salir}>
        Cerrar sesión
      </button>
    </div>
  );
}
