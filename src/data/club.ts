/**
 * Clubes de beneficios.
 *
 * Cada entrada genera dos pantallas:
 *   /club/<slug>          → alta del cliente (es lo que apunta el QR)
 *   /club/<slug>/validar  → pantalla del salón para canjear el código
 *
 * Para sumar una marca nueva alcanza con agregar un objeto acá: no hay que
 * tocar código.
 */

export type ClubSucursal = {
  /** Va en el QR como ?s=<slug>. */
  slug: string;
  nombre: string;
};

export type ClubConfig = {
  slug: string;
  nombre: string;
  logo: string;
  logoAlt: string;
  /** Color de acento de la marca (botones y detalles). */
  acento: string;
  /** Color del texto sobre el acento. */
  acentoTexto: string;
  /** Prefijo de los códigos: LVE-7F3K. Letras, 2 a 5 caracteres. */
  prefijoCodigo: string;
  titulo: string;
  bajada: string;
  /** Qué se lleva la persona por anotarse. Es lo único que lee de verdad. */
  beneficio: string;
  /** Condiciones en letra chica. */
  condiciones: string;
  /** Días que dura el código antes de vencer. */
  vigenciaDias: number;
  /** Vacío = no se pregunta la sucursal (se toma la del QR si viene). */
  sucursales: ClubSucursal[];
  /** Vacío = el barrio se carga como texto libre. */
  barrios: string[];
  /** Pie de la pantalla. */
  contacto?: string;
};

/**
 * PENDIENTE DE DEFINIR CON LA VIEJA ESCUELA — no publicar sin esto:
 *   - `beneficio`: el texto real de la promo. Hoy dice "a definir" y se ve en
 *     pantalla, así que es el único bloqueante duro para lanzar.
 *   - `barrios`: si quieren lista cerrada para segmentar. Vacío = texto libre.
 *
 * Una sucursal no se "lanza" agregándola acá: se lanza cuando existe el QR que
 * apunta a /club/la-vieja-escuela?s=<slug>. Tenerla en la lista solo habilita
 * que ese valor se acepte y que aparezca en el desplegable cuando el QR no la
 * trae.
 */
export const clubes: ClubConfig[] = [
  {
    slug: "la-vieja-escuela",
    nombre: "La Vieja Escuela",
    logo: "/assets/clients/la-vieja-escuela.jpg",
    logoAlt: "Logo de La Vieja Escuela",
    acento: "#1f1f22",
    acentoTexto: "#ffffff",
    prefijoCodigo: "LVE",
    titulo: "Sumate a la comunidad LVE.",
    bajada: "Dejanos tus datos y llevate un beneficio de bienvenida.",
    beneficio: "Beneficio de bienvenida a definir",
    condiciones:
      "Válido una sola vez, presentando el código en el local. No acumulable con otras promociones.",
    vigenciaDias: 30,
    sucursales: [
      { slug: "santa-fe", nombre: "Santa Fe" }
      // Cuando toque la segunda, descomentar y confirmar el nombre que quieren
      // mostrar (asumo Av. 24 de Septiembre por "la 24", sin confirmar):
      // { slug: "24-de-septiembre", nombre: "24 de Septiembre" }
    ],
    barrios: []
  }
];

export function obtenerClub(slug: string): ClubConfig | undefined {
  return clubes.find((club) => club.slug === slug);
}
