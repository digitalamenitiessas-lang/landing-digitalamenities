# Digital Amenities Landing

Landing institucional en Next.js (App Router) para Digital Amenities.

## Requisitos

- Node.js 20+
- npm

## Desarrollo

```bash
npm install
npm run dev
```

Scripts: `dev`, `build`, `start`, `lint` (ESLint 9 con `eslint-config-next`).

## Variables de entorno

Copiar `.env.local.example` a `.env.local`. Sin `RESEND_API_KEY` el formulario
responde 503 y no envía nada; el resto del sitio funciona igual.

## Estructura

- `src/app/page.tsx`: home (portada, clientes, proyectos, soluciones, cómo
  trabajamos, productos, preguntas y contacto)
- `src/app/casos/[slug]/page.tsx`: página de cada caso
- `src/app/herramientas/`: herramientas gratuitas
- `src/app/layout.tsx`: metadata, Open Graph, JSON-LD y tipografía
- `src/app/globals.css`: hoja de estilos única, ordenada por bloques
- `src/app/{robots,sitemap,manifest}.ts`: archivos de indexación
- `src/app/api/contact/route.ts`: envío de mails con Resend (honeypot + rate limit)
- `src/app/api/v/route.ts`: medición de visitas propia, sin cookies
- `src/data/site-content.ts`: textos, links y lista de clientes
- `src/data/casos.ts`: contenido de los tres casos con página propia
- `public/assets/casos`: capturas de los sistemas

## Notas de implementación

- **Capturas**: salen del código de cada sistema corriendo en una copia local,
  con una base vacía y datos inventados. Nunca de producción. Escritorio a
  1920×1200 y celular a 780×1600, en webp. `Captura` muestra la de celular bajo
  640px, porque la de escritorio achicada no se lee.
- **Recorridos de la home** (`historia.tsx`): el texto avanza y la escena queda
  fija. Cada bloque que cruza la línea de lectura cambia `paso`, y la escena se
  dibuja según ese número. La condición de dos columnas está repetida en
  `historia.tsx` y `globals.css`; cambiarla en los dos.
- **Demostraciones** (`demo-reserva`, `demo-reparto`): recrean una función
  verificada, no se conectan con nada y avisan que los datos son de ejemplo. Las
  mueve el scroll y también se pueden tocar.
- **Movimiento**: el resto son animaciones CSS atadas al scroll. Donde el
  navegador no las soporta, o con movimiento reducido, todo queda en su lugar
  final. `Agua` dibuja las ondas sobre las venecitas y se apaga sola.
- **Color**: los fondos de las pantallas son venecitas de pileta. El dibujo es
  `venecitas.svg` y el color lo pone `--plano`.
- **Agregar un caso**: sumarlo a `casos.ts`, poner su `slug` en `caseStudies` y
  agregar `og-<slug>.jpg` (1200×630). La página, el sitemap y los metadatos salen
  solos; el recorrido de la home se arma a mano en `historia.tsx`.
- **Herramientas en la home** (`components/herramientas/herramientas-home.tsx`):
  muestras que funcionan. La de truco corre un ejemplo, salvo que el teléfono
  tenga una partida empezada: ahí muestra esa y guarda lo que se anote. Comparten
  la lógica con cada herramienta (`truco-partida`, `cuenta-gastos`, `qr`).
- **Qué se puede afirmar**: el inventario y el origen de cada dato están en notas
  internas. No van en el repositorio, que es público.

## Pendientes conocidos

- Las tipografías Karla están en `.ttf`; convertirlas a `.woff2` bajaría ~45% el
  peso. Hay 8 variantes en `src/app/fonts` que no se registran en `layout.tsx`.
- `npm audit` reporta 2 vulnerabilidades de `postcss` que sólo se resuelven
  actualizando a Next 16 (cambio mayor, pendiente de evaluar).
