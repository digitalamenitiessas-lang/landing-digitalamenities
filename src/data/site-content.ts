export type NavItem = {
  label: string;
  href: string;
  /** Solo aparece en el menú mobile (en desktop lo reemplaza el botón de contacto). */
  mobileOnly?: boolean;
};

export type OptionalLink = {
  label: string;
  href?: string;
};

export type Product = {
  name: string;
  logo: string;
  alt: string;
  eyebrow: string;
  description: string;
  cta: OptionalLink;
};

export type ValuePoint = {
  title: string;
  description: string;
};

export type Capability = {
  title: string;
  description: string;
};

export type ProcessStep = {
  title: string;
  description: string;
};

export type CaseStudy = {
  name: string;
  category: string;
  result: string;
  /** Si falta, se muestra el wordmark de texto indicado en `wordmark`. */
  logo?: string;
  /** Ajuste óptico del logo dentro de su caja (por defecto 1). */
  logoScale?: number;
  /** Estilo del wordmark de texto cuando no hay archivo de logo. */
  wordmark?: "oakland";
  /** Publicación del caso en el Instagram del estudio. */
  link?: string;
  featured?: { stat: string; statLabel: string; body: string };
};

export const siteUrl = "https://digitalamenities.com.ar";

export const instagramUrl = "https://www.instagram.com/digital.amenities/";

const instagramPost = (id: string) => `https://www.instagram.com/digital.amenities/p/${id}/`;

// Con "/" adelante: funcionan igual desde la home (solo scrollea) y desde
// cualquier página interna, como /herramientas.
export const navItems: NavItem[] = [
  { label: "Qué hacemos", href: "/#amenity-digital" },
  { label: "Casos", href: "/#casos" },
  { label: "Cómo trabajamos", href: "/#como-trabajamos" },
  { label: "Productos", href: "/#productos" },
  { label: "Herramientas", href: "/herramientas" },
  { label: "Contacto", href: "/#contacto", mobileOnly: true }
];

export const featuredProducts: Product[] = [
  {
    name: "Citify",
    logo: "/assets/products/citify-logo.png",
    alt: "Logo de Citify",
    eyebrow: "Edificios y consorcios",
    description:
      "Los vecinos del edificio, los comercios del barrio y la administración del consorcio en un mismo lugar.",
    cta: {
      label: "Conocer Citify",
      href: "https://citify.com.ar"
    }
  },
  {
    name: "Countrify",
    logo: "/assets/products/countrify-logo.png",
    alt: "Logo de Countrify",
    eyebrow: "Barrios privados y countries",
    description:
      "Beneficios de comercios cercanos, comunicación interna y gestión del barrio, en una sola app.",
    cta: {
      label: "Conocer Countrify",
      href: "https://countrify.com.ar"
    }
  }
];

export const amenityPoints: ValuePoint[] = [
  {
    title: "Experiencia",
    description: "Una capa digital propia que tu cliente usa, disfruta y recuerda."
  },
  {
    title: "Operación",
    description: "Procesos centralizados, tareas automatizadas e información en un solo lugar."
  },
  {
    title: "Diferencia",
    description: "No es una app de moda: es una herramienta difícil de reemplazar."
  }
];

// Texto provisorio: falta que lo confirme el dueño.
export const processSteps: ProcessStep[] = [
  {
    title: "Charlamos",
    description: "Nos contás cómo funciona tu negocio hoy y qué te está frenando."
  },
  {
    title: "Relevamos y proponemos",
    description: "Bajamos todo a requerimientos claros y te pasamos una propuesta por escrito."
  },
  {
    title: "Construimos por etapas",
    description: "Te mostramos avances y lo probás con tu equipo antes de salir."
  },
  {
    title: "Lanzamos y acompañamos",
    description: "Lo ponemos en marcha, capacitamos al equipo y seguimos con soporte y mejoras."
  }
];

export const capabilities: Capability[] = [
  {
    title: "A medida",
    description: "Construido sobre la lógica de tu negocio, no sobre una plantilla."
  },
  {
    title: "Con IA donde sirve",
    description: "Bots, asistentes y automatizaciones cuando resuelven algo concreto."
  },
  {
    title: "Conectado",
    description: "Stock, turnos, ventas y equipo hablando entre sí."
  },
  {
    title: "Escalable",
    description: "Una base sólida para crecer por etapas, sin rehacer todo."
  }
];

export const caseStudies: CaseStudy[] = [
  {
    // Logo sacado de la foto de perfil de @casafe.pilates (150 px), pasado a
    // tinta negra. Si el estudio pasa el archivo original, reemplazarlo.
    name: "Casa Fe",
    category: "Pilates",
    result: "Turnos, cupos, listas de espera y cobros funcionando desde el día de apertura.",
    logo: "/assets/clients/casa-fe-logo.png",
    link: instagramPost("DfVa1JnmfIi"),
    featured: {
      stat: "24 días",
      statLabel: "de 178 requerimientos a un sistema funcionando el día de la apertura.",
      body: "Plataforma de gestión para el equipo y portal para que las alumnas reserven: cupos, planes mensuales, cancelaciones, listas de espera, cobros y pago a profesoras."
    }
  },
  {
    name: "Hotel Mediterráneo",
    category: "Hotelería",
    result: "Reservas, habitaciones, limpieza y cierres de caja conectados, con un asistente de IA.",
    logo: "/assets/clients/hotel-mediterraneo-logo.png",
    logoScale: 0.95,
    link: instagramPost("DezLkKBICtD")
  },
  {
    name: "Malala",
    category: "Belleza",
    result: "Turnos online, caja, stock y comisiones de dos sucursales en un solo sistema.",
    logo: "/assets/clients/malala-logo.jpg",
    logoScale: 1.1,
    link: instagramPost("Deu-fBQmcwa")
  },
  {
    name: "La Vieja Escuela",
    category: "Bar café",
    result: "Compras, stock y producción de dos sucursales, sincronizados con Fudo.",
    logo: "/assets/clients/la-vieja-escuela.jpg",
    logoScale: 1.1,
    link: instagramPost("DgK0rNjlXR0")
  },
  {
    // Categoría y resultado redactados por nosotros: el dueño puede ajustarlos.
    name: "Oakland Institute",
    category: "Educación",
    result: "Inscripciones, cobros, asistencia y un portal para dirección, docentes y familias.",
    wordmark: "oakland"
  },
  {
    // Resultado provisorio: falta que lo confirme el dueño. Logo sacado de la
    // foto de perfil de @deltata.empanadas, pasado a tinta negra.
    name: "Del Tata",
    category: "Empanadas",
    result: "Pedidos del carrito verde ordenados en un solo sistema, sin papelitos ni mensajes perdidos.",
    logo: "/assets/clients/del-tata-logo.png",
    // Es un sello redondo con mucho detalle: sin escala queda chico al lado
    // de los logos horizontales.
    logoScale: 1.3
  },
  {
    name: "Miska Muska",
    category: "Pastelería",
    result: "Sistema de pedidos con un bot de IA que atiende por WhatsApp las 24 horas.",
    // Versión monocroma (letras sin el disco rosa) para que tenga contraste en gris.
    logo: "/assets/clients/miskamuska-logo-mono.png",
    logoScale: 0.85
  },
  {
    name: "Bonivibe",
    category: "Indumentaria",
    result: "Tienda, stock, pedidos y promociones en un solo sistema.",
    logo: "/assets/clients/bonivibe-logo.png",
    logoScale: 0.75,
    link: instagramPost("DeFMWd1lFCz")
  },
  {
    name: "Sisso",
    category: "SaaS de turnos",
    result: "Plataforma de turnos para peluquerías, pensada para varios locales.",
    logo: "/assets/clients/sisso-logo.png"
  },
  {
    name: "Marco Rossi",
    category: "Legal",
    result: "Presencia web institucional, sobria y clara.",
    logo: "/assets/clients/marco-rossi-logo.png",
    logoScale: 0.85
  }
];

const NBSP = String.fromCharCode(160);

// Va después de caseStudies para que el conteo nunca quede desactualizado.
export const heroMetrics: { value: string; label: string }[] = [
  { value: String(caseStudies.length), label: "negocios con sistema propio" },
  { value: "2", label: "plataformas propias" },
  // NBSP: "Casa Fe" nunca se corta en dos líneas.
  { value: "24 días", label: `de 178 requerimientos a un sistema funcionando, en Casa${NBSP}Fe` }
];

export const ctaLinks: {
  primary: OptionalLink;
  secondary: OptionalLink;
} = {
  primary: {
    label: "Contanos tu proyecto",
    href: undefined
  },
  secondary: {
    label: "Ver casos",
    href: "#casos"
  }
};
