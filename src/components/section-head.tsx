import type { ReactNode } from "react";

type SectionHeadProps = {
  titleId: string;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
};

/** Cabecera compartida de sección: h2 a la izquierda y bajada a la derecha. */
export function SectionHead({ titleId, title, lead, className }: SectionHeadProps) {
  return (
    <div className={["section-head", className].filter(Boolean).join(" ")}>
      <h2 id={titleId}>{title}</h2>
      {lead ? <p className="lead">{lead}</p> : null}
    </div>
  );
}
