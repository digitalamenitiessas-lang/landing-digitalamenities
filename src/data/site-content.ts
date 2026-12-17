import type { Caso } from "@/data/casos";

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
  phone: { src: string; alt: string };
  screen: { src: string; alt: string };
  cta: OptionalLink;
};

export type ProcessStep = {
  title: string;
  description: string;
  /** Cómo se dio ese paso en Casa Fe. Documentado en el repo de ese proyecto. */
  example: string;
};

export type Solution = {
  id: "gestion" | "portales" | "integraciones" | "ia";
  title: string;
  description: string;
  /** Proyectos donde se puede verificar. */
  proofs: { label: string; text: string; href?: string }[];
};

export type Faq = { question: string; answer: string };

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
  /** Página propia del caso (ver src/data/casos.ts). */
  slug?: Caso["slug"];
};

export const siteUrl = "https://digitalamenities.com.ar";

export const instagramUrl = "https://www.instagram.com/digital.amenities/";

const instagramPost = (id: string) => `https://www.instagram.com/digital.amenities/p/${id}/`;

// Con "/" adelante: funcionan igual desde la home (solo scrollea) y desde
// cualquier página interna, como /herramientas.
export const navItems: NavItem[] = [
  { label: "Proyectos", href: "/#proyectos" },
  { label: "Soluciones", href: "/#soluciones" },
  { label: "Cómo trabajamos", href: "/#como-trabajamos" },
  { label: "Productos", href: "/#productos" },
  { label: "Herramientas", href: "/herramientas" },
  { label: "Preguntas frecuentes", href: "/#preguntas", mobileOnly: true },
  { label: "Contacto", href: "/#contacto", mobileOnly: true }
];

export const featuredProducts: Product[] = [
  {
    name: "Citify",
    logo: "/assets/products/citify-isologo-claro.svg",
    alt: "Logo de Citify",
    eyebrow: "Edificios y consorcios",
    description:
      "Beneficios en comercios cercanos, pizarra de quejas y comunicados del consorcio, con un redactor con IA para la administración.",
    phone: {
      src: "/assets/casos/citify-cel-inicio.webp",
      alt: "Inicio de Citify para un vecino: pizarra, comunicados, mercado, ubicaciones y locales con descuento."
    },
    screen: {
      src: "/assets/casos/citify-pizarra.webp",
      alt: "Pizarra de quejas de Citify vista por la administración, con una queja recibida y otra en curso."
    },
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
      "Beneficios de comercios cercanos, comunicados del barrio y compra y venta entre vecinos, en una sola app.",
    phone: {
      src: "/assets/casos/countrify-cel-comunicados.webp",
      alt: "Comunicados del barrio en Countrify: poda en la calle principal, reapertura de la pileta y fumigación."
    },
    screen: {
      src: "/assets/casos/countrify-pizarra.webp",
      alt: "Pizarra de Countrify vista por la administración, con la respuesta a un vecino."
    },
    cta: {
      label: "Conocer Countrify",
      href: "https://countrify.com.ar"
    }
  }
];

// Texto provisorio: falta que lo confirme el dueño. Los ejemplos de Casa Fe
// salen de la documentación de ese proyecto.
export const processSteps: ProcessStep[] = [
  {
    title: "Entendemos el negocio",
    description: "Nos contás cómo trabajás hoy, quién hace cada cosa y dónde se traba.",
    example: "El relevamiento dejó 178 requerimientos escritos."
  },
  {
    title: "Definimos alcance y propuesta",
    description:
      "Recibís por escrito qué incluye el sistema, qué queda afuera y en qué etapas se hace.",
    example: "El inventario quedó fuera de la primera etapa."
  },
  {
    title: "Construimos y validamos por etapas",
    description: "Ves avances que funcionan y los probás con tu equipo antes de salir.",
    example:
      "Probamos con las cuentas de una clienta y de una profesora antes de abrir."
  },
  {
    title: "Implementamos y acompañamos",
    description: "Lo ponemos en marcha y lo ajustamos con lo que aparece en el uso diario.",
    example: "La venta de productos se sumó después de la apertura, a pedido del estudio."
  }
];

export const solutions: Solution[] = [
  {
    id: "gestion",
    title: "Sistemas de gestión a medida",
    description:
      "Ventas, caja, stock, reservas y equipo en un solo lugar, con las reglas de tu negocio.",
    proofs: [
      { label: "Malala", text: "ventas, comisiones y caja de dos sucursales", href: "/casos/malala" },
      {
        label: "Hotel Mediterráneo",
        text: "reservas, limpieza y cierres de turno",
        href: "/casos/hotel-mediterraneo"
      },
      {
        label: "La Vieja Escuela",
        text: "stock, producción y compras de dos sucursales",
        href: "/casos/la-vieja-escuela"
      }
    ]
  },
  {
    id: "portales",
    title: "Aplicaciones y portales",
    description:
      "Lo que usan tus clientes desde el teléfono, conectado con el sistema que usa tu equipo.",
    proofs: [
      { label: "Casa Fe", text: "portal para reservar clases", href: "/casos/casa-fe" },
      { label: "Citify y Countrify", text: "apps para vecinos", href: "/#productos" }
    ]
  },
  {
    id: "integraciones",
    title: "Integraciones y automatizaciones",
    description: "Conectamos los programas que ya usás y evitamos que alguien cargue dos veces lo mismo.",
    proofs: [
      {
        label: "La Vieja Escuela",
        text: "sigue vendiendo con Fudo y las ventas llegan solas",
        href: "/casos/la-vieja-escuela"
      },
      { label: "Casa Fe", text: "revisa todos los días qué planes renovar y avisa", href: "/casos/casa-fe" }
    ]
  },
  {
    id: "ia",
    title: "IA aplicada a necesidades concretas",
    description:
      "Asistentes que consultan tus datos, respetan los permisos y piden confirmación antes de cargar algo.",
    proofs: [
      {
        label: "Hotel Mediterráneo",
        text: "un asistente que busca disponibilidad y carga reservas",
        href: "/casos/hotel-mediterraneo"
      },
      {
        label: "Malala",
        text: "consultas al sistema desde Claude o ChatGPT",
        href: "/casos/malala"
      },
      {
        label: "Miska Muska",
        text: "un bot que toma pedidos por WhatsApp",
        href: "/casos/miska-muska"
      }
    ]
  }
];

// Solo respuestas con respaldo en los proyectos. Plazos, precios, soporte y
// forma de contratación no están definidos: no prometer nada de eso acá hasta
// que lo confirme el dueño.
export const faqs: Faq[] = [
  {
    question: "¿Trabajan con negocios de mi rubro?",
    answer:
      "Hicimos sistemas para un estudio de pilates, un hotel, un salón de belleza, un bar café, una pastelería, un instituto educativo y comercios de indumentaria y comidas. Si tu rubro no está en la lista, igual sirve: empezamos por entender cómo trabajás."
  },
  {
    question: "Ya uso otro programa. ¿Tengo que dejarlo?",
    answer:
      "No siempre. La Vieja Escuela sigue vendiendo con Fudo y nuestro sistema toma esas ventas para manejar stock, producción y compras. Cuando el programa que usás permite conectarse, lo integramos."
  },
  {
    question: "¿Cuánto cuesta y cuánto tarda?",
    answer:
      "Depende del alcance, por eso primero relevamos y después pasamos una propuesta por escrito. Como referencia, entre el primer desarrollo de Casa Fe y la apertura del estudio pasaron dos meses, y el sistema siguió creciendo después."
  },
  {
    question: "¿Todo mi equipo va a ver todo?",
    answer:
      "No. Cada persona entra con su usuario y ve lo que le corresponde. En Malala, por ejemplo, los permisos cambian según el rol y la sucursal."
  },
  {
    question: "¿Hace falta usar inteligencia artificial?",
    answer:
      "No. La sumamos cuando resuelve algo puntual, como consultar disponibilidad escribiendo una pregunta. El sistema funciona completo sin ella."
  }
];

export const caseStudies: CaseStudy[] = [
  {
    name: "Miska Muska",
    category: "Pastelería",
    result: "Sistema de pedidos con un bot de IA que atiende por WhatsApp las 24 horas.",
    // Versión monocroma (letras sin el disco rosa) para que tenga contraste en gris.
    logo: "/assets/clients/miskamuska-logo-mono.png",
    logoScale: 0.85,
    slug: "miska-muska"
  },
  {
    name: "La Vieja Escuela",
    category: "Bar café",
    result: "Compras, stock y producción de dos sucursales, sincronizados con Fudo.",
    logo: "/assets/clients/la-vieja-escuela.jpg",
    logoScale: 1.1,
    link: instagramPost("DgK0rNjlXR0"),
    slug: "la-vieja-escuela"
  },
  {
    name: "Hotel Mediterráneo",
    category: "Hotelería",
    result: "Reservas, habitaciones, limpieza y cierres de caja conectados, con un asistente de IA.",
    logo: "/assets/clients/hotel-mediterraneo-logo.png",
    logoScale: 0.95,
    link: instagramPost("DezLkKBICtD"),
    slug: "hotel-mediterraneo"
  },
  {
    // Logo sacado de la foto de perfil de @casafe.pilates (150 px), pasado a
    // tinta negra. Si el estudio pasa el archivo original, reemplazarlo.
    name: "Casa Fe",
    category: "Pilates",
    result: "Turnos, cupos, listas de espera y cobros funcionando desde el día de apertura.",
    logo: "/assets/clients/casa-fe-logo.png",
    link: instagramPost("DfVa1JnmfIi"),
    slug: "casa-fe"
  },
  {
    name: "Malala",
    category: "Belleza",
    // Sin turnos a propósito: ver las notas internas antes de sumarlos.
    result: "Ventas, caja, stock y comisiones de dos sucursales en un solo sistema.",
    logo: "/assets/clients/malala-logo.jpg",
    logoScale: 1.1,
    link: instagramPost("Deu-fBQmcwa"),
    slug: "malala"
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
