/**
 * Dibujos de línea de cada herramienta, en el trazo de la marca (negro, sin
 * colores). Van en el índice y en el encabezado de cada herramienta.
 */

type Props = { slug: string; className?: string };

const trazo = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const
};

function Truco() {
  return (
    <>
      {/* Naipe de atrás, con el dorso rayado */}
      <g transform="rotate(-14 60 64)">
        <rect x="26" y="24" width="44" height="66" rx="5" {...trazo} fill="var(--paper)" />
        <path d="M33 34 L63 80 M33 46 L55 80 M33 58 L47 80 M41 34 L63 68 M49 34 L63 56" {...trazo} strokeWidth={1.2} />
      </g>
      {/* Naipe de adelante: el ancho de espada */}
      <g transform="rotate(10 64 64)">
        <rect x="46" y="26" width="44" height="66" rx="5" {...trazo} fill="#fff" />
        <text x="52" y="42" fontSize="13" fontWeight="700" fill="currentColor" fontFamily="inherit">
          1
        </text>
        <path d="M68 40 L68 70" {...trazo} strokeWidth={3} />
        <path d="M68 40 L65.5 46 M68 40 L70.5 46" {...trazo} strokeWidth={1.6} />
        <path d="M61 70 L75 70" {...trazo} />
        <path d="M68 70 L68 78" {...trazo} strokeWidth={3.5} />
        <circle cx="68" cy="81" r="2.6" fill="currentColor" />
      </g>
    </>
  );
}

function Gastos() {
  return (
    <>
      {/* Ticket con el borde de abajo cortado */}
      <path
        d="M26 18 H74 V86 L68 92 L62 86 L56 92 L50 86 L44 92 L38 86 L32 92 L26 86 Z"
        {...trazo}
        fill="#fff"
      />
      <path d="M34 32 H66 M34 42 H58 M34 52 H62" {...trazo} strokeWidth={2} />
      <path d="M34 70 H66" {...trazo} strokeWidth={3.5} />
      {/* El "dividido" */}
      <circle cx="84" cy="78" r="17" fill="currentColor" />
      <path d="M76 78 H92" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <circle cx="84" cy="71" r="2.2" fill="#fff" />
      <circle cx="84" cy="85" r="2.2" fill="#fff" />
    </>
  );
}

function WhatsApp() {
  return (
    <>
      {/* Globo de chat */}
      <path d="M60 20 A38 38 0 1 1 33 85 L22 98 L26 80 A38 38 0 0 1 60 20 Z" {...trazo} fill="#fff" />
      {/* Un QR adentro */}
      <g {...trazo} strokeWidth={2.2}>
        <rect x="40" y="38" width="13" height="13" rx="1" />
        <rect x="67" y="38" width="13" height="13" rx="1" />
        <rect x="40" y="65" width="13" height="13" rx="1" />
      </g>
      <g fill="currentColor">
        <rect x="44" y="42" width="5" height="5" />
        <rect x="71" y="42" width="5" height="5" />
        <rect x="44" y="69" width="5" height="5" />
        <rect x="58" y="40" width="4" height="4" />
        <rect x="58" y="50" width="4" height="4" />
        <rect x="62" y="60" width="4" height="4" />
        <rect x="68" y="66" width="4" height="4" />
        <rect x="76" y="62" width="4" height="4" />
        <rect x="58" y="70" width="4" height="4" />
        <rect x="72" y="74" width="4" height="4" />
        <rect x="64" y="76" width="4" height="4" />
      </g>
    </>
  );
}

const DIBUJOS: Record<string, () => React.JSX.Element> = {
  "anotador-de-truco": Truco,
  "dividir-gastos": Gastos,
  "link-de-whatsapp": WhatsApp
};

export function Ilustracion({ slug, className }: Props) {
  const Dibujo = DIBUJOS[slug];
  if (!Dibujo) return null;
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <Dibujo />
    </svg>
  );
}
