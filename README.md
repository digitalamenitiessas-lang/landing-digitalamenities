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

- `src/app/page.tsx` — home (hero, productos, amenity digital, capacidades, casos, contacto)
- `src/app/layout.tsx` — metadata, Open Graph, JSON-LD y tipografía
- `src/app/globals.css` — hoja de estilos única, ordenada por bloques
- `src/app/opengraph-image.tsx` — imagen de compartido generada en build
- `src/app/{robots,sitemap,manifest}.ts` — archivos de indexación
- `src/app/api/contact/route.ts` — envío de mails con Resend (honeypot + rate limit)
- `src/data/site-content.ts` — todos los textos, links y casos en un solo lugar
- `src/components/` — header, modal de contacto, marquesina de logos, reveal, lottie
- `public/assets` — marca, productos, clientes y la animación del hero

## Club de beneficios

Pantallas de marca blanca para los clientes de Digital Amenities, pensadas como
destino de un QR impreso:

- `/club/<marca>` — alta del cliente final. Devuelve un código único.
- `/club/<marca>/validar` — pantalla del salón para canjearlo.

Para dar de alta una marca nueva alcanza con agregar un objeto en
`src/data/club.ts`: no hay que tocar código.

Puesta en marcha:

```bash
# 1. Cargá DATABASE_URL y CLUB_STAFF_PASSWORD en .env.local
# 2. Creá las tablas (es idempotente)
npm run db:setup
```

El QR puede llevar de dónde se escaneó, y eso queda guardado con cada alta:

```
/club/la-vieja-escuela?s=<sucursal>&p=<lugar>
```

Un QR por sucursal y por ubicación (mesa, barra, Instagram) permite medir qué
pieza trae gente sin cambiar nada de código.

Datos personales (Ley 25.326):

- El consentimiento queda fechado en `consintio_el`. Sin esa columna no había
  forma de probar que la persona aceptó.
- `baja_el` existe para marcar a quien pide que lo borren. **Todavía no hay
  pantalla ni endpoint para cargarla**: hoy se hace por SQL. Antes de salir a
  producción hay que decidir el circuito de baja y dejarlo escrito en el texto
  que ve la persona.
- La base de clientes finales la tiene que inscribir el comercio en el Registro
  Nacional de Bases de Datos de la AAIP. Es trámite del responsable, no del
  repositorio, pero conviene avisarlo por escrito.

Límites conocidos (están así a propósito, no son olvidos):

- **Nadie verifica que el teléfono sea de quien se anota.** Diez números
  inventados son diez beneficios. Cerrarlo de verdad requiere un código por
  WhatsApp, que necesita la API de Meta aprobada.
- Si alguien manda el teléfono de otra persona al alta, recibe el código de esa
  persona (no el nombre). El freno es humano: la pantalla de canje muestra a
  quién pertenece el código.
- La clave del salón es una sola por marca y la sesión dura 12 horas,
  verificadas en el servidor. Sirve para que un cliente no entre; no sirve para
  auditar qué mozo canjeó qué, ni para dar de baja a una persona sin cambiarle
  la clave a todo el local.
- El rate limit vive en memoria de cada instancia. Frena el spam torpe, no un
  ataque distribuido.

Detalles que conviene no romper:

- Los teléfonos se normalizan a 10 dígitos nacionales antes de guardarse
  (`normalizarWhatsapp`). Sin eso, la misma persona escribiendo el número de
  dos formas distintas se lleva dos códigos.
- El canje usa un `update` condicional: dos personas canjeando el mismo código
  a la vez no pueden descontarlo dos veces.
- La clave del salón es compartida por local. Alcanza para que un cliente no
  entre a marcar códigos; no sirve para auditar qué mozo hizo qué.

## Notas de implementación

- **Hero**: el título y la animación comparten fila en todos los anchos. Lo único
  que cambia por breakpoint es el reparto de columnas (`--hero-visual-bleed`
  controla cuánto se derrama la animación fuera de su columna).
- **Lottie**: `lottie-web` se importa de forma diferida y sólo cuando el hero
  está por entrar en viewport; se pausa fuera de pantalla, con la pestaña oculta
  o si el usuario pidió menos movimiento.
- **Contenido**: para agregar un caso o cambiar un texto, editar
  `src/data/site-content.ts`. Los logos van en `public/assets/clients`.

## Pendientes conocidos

- Las tipografías Karla están en `.ttf`; convertirlas a `.woff2` bajaría ~45% el
  peso. Hay 8 variantes en `src/app/fonts` que no se registran en `layout.tsx`.
- `npm audit` reporta 2 vulnerabilidades de `postcss` que sólo se resuelven
  actualizando a Next 16 (cambio mayor, pendiente de evaluar).
