import type { ReactNode } from "react";

type SectionHeadProps = {
  /** Número de sección, ej. "01". */
  num: string;
  label: string;
  titleId: string;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
};

/**
 * Cabecera compartida de sección: regla negra de 1px, etiqueta numerada en
 * Light Italic, h2 y bajada opcional. En desktop la etiqueta ocupa las
 * columnas 1–3 y el título las 4–12.
 */
export function SectionHead({ num, label, titleId, title, lead, className }: SectionHeadProps) {
  return (
    <div className={["section-head", className].filter(Boolean).join(" ")}>
      <p className="label">
        <span className="label-num">{num}</span> {label}
      </p>
      <div className="section-head-main">
        <h2 id={titleId}>{title}</h2>
        {lead ? <p className="lead">{lead}</p> : null}
      </div>
    </div>
  );
}
