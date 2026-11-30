/**
 * Herramientas gratis de /herramientas: pequeños "amenities digitales".
 *
 * Cada una tiene su propia página para que Google la encuentre por lo que la
 * gente busca ("anotador de truco online", "dividir gastos"), así que el
 * título y la descripción de acá son los que salen en los resultados.
 * Para sumar una: agregar el objeto, crear src/app/herramientas/<slug>/page.tsx
 * y listo (el sitemap y el índice la toman solas).
 */

export type Herramienta = {
  slug: string;
  nombre: string;
  /** Una línea para la tarjeta del índice. */
  bajada: string;
  /** <title> de la página: lo que la gente escribe en Google. */
  tituloSeo: string;
  descripcionSeo: string;
  /** Para quién es, en la tarjeta: "Para la juntada", "Para tu negocio". */
  para: string;
};

export const herramientas: Herramienta[] = [
  {
    slug: "anotador-de-truco",
    nombre: "Anotador de truco",
    bajada: "A 15 o a 30, con los fósforos dibujados, deshacer y la pantalla siempre prendida.",
    tituloSeo: "Anotador de truco online gratis",
    descripcionSeo:
      "Anotador de truco gratis para el celular: partidas a 15 o a 30, malas y buenas, fósforos dibujados y deshacer. Sin descargar nada.",
    para: "Para la mesa"
  },
  {
    slug: "dividir-gastos",
    nombre: "Dividir gastos",
    bajada: "Cada uno carga lo que puso y te dice quién le transfiere a quién, con la menor cantidad de transferencias.",
    tituloSeo: "Dividir gastos entre amigos: quién le debe a quién",
    descripcionSeo:
      "Calculadora gratis para dividir los gastos del asado, la juntada o el viaje: cargás lo que puso cada uno y te dice quién le transfiere a quién.",
    para: "Para la juntada"
  },
  {
    slug: "link-de-whatsapp",
    nombre: "Link de WhatsApp y QR",
    bajada: "Escribís tu número y un mensaje, y te da el link para compartir y un QR listo para imprimir.",
    tituloSeo: "Generador de link de WhatsApp y código QR gratis",
    descripcionSeo:
      "Creá gratis un link de WhatsApp con mensaje y su código QR para imprimir en tu local, tu menú o tus tarjetas. Para números de Argentina y de otros países.",
    para: "Para tu negocio"
  }
];

export const herramientaPorSlug = (slug: string) => herramientas.find((h) => h.slug === slug);
