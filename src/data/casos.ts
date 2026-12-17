/**
 * Casos con página propia (/casos/<slug>).
 *
 * De dónde sale cada cosa:
 * - Las pantallas son capturas del código que está en producción, corriendo en
 *   una copia local con una base vacía y datos inventados. No hay nombres,
 *   importes ni contactos de clientes reales.
 * - `funciones` lista solo lo que existe en el sistema desplegado. Son
 *   funciones, no resultados: no prometen ahorro ni ventas.
 * - `documentado` es lo único que se presenta como resultado. Sin un número
 *   respaldado, no va y la página no muestra esa parte.
 */

export type Pantalla = {
  id: string;
  /** Texto corto de la pestaña o del pie. */
  titulo: string;
  texto: string;
  /** Captura de escritorio, 1920×1200. */
  escritorio: string;
  /** La misma pantalla en el celular, 780×1600. Es la que se ve bajo 640px. */
  celular: string;
  alt: string;
};

export type Paso = { titulo: string; texto: string; imagen: string; alt: string };

export type Caso = {
  slug: "miska-muska" | "la-vieja-escuela" | "hotel-mediterraneo" | "casa-fe" | "malala";
  nombre: string;
  rubro: string;
  titular: string;
  bajada: string;
  problema: string;
  solucion: string;
  /** Lo que se cuenta en la home mientras se hace scroll. Corto a propósito. */
  historia: { problema: string; pasos: { titulo: string; texto: string }[]; ademas: string };
  funciones: { titulo: string; items: string[] }[];
  documentado?: { dato: string; texto: string };
  portada: Pantalla;
  recorrido?: { titulo: string; bajada: string; pasos: Paso[] };
  pantallas: Pantalla[];
  metaDescripcion: string;
};

const img = (nombre: string) => `/assets/casos/${nombre}.webp`;

export const casos: Caso[] = [
  {
    slug: "miska-muska",
    nombre: "Miska Muska",
    rubro: "Pastelería",
    titular: "El bot toma el pedido por WhatsApp y lo deja anotado en el panel.",
    bajada:
      "Un bot con IA que atiende los chats y un panel donde el equipo ve cada conversación y cada pedido.",
    problema:
      "Los encargos de tortas, desayunos y cajas llegan por chat y a cualquier hora. Cada uno lleva varias preguntas antes de quedar anotado: qué producto, para qué día, cómo se retira y si ya se pagó.",
    solucion:
      "Un bot que conoce el catálogo atiende el chat, cotiza y carga el pedido. El equipo ve todo en un panel: los chats, los pedidos que esperan el comprobante y las conversaciones que necesitan a una persona.",
    historia: {
      problema:
        "Los encargos llegan por chat a cualquier hora, y cada uno lleva varias preguntas antes de quedar anotado.",
      pasos: [
        {
          titulo: "El bot atiende y muestra lo que hay",
          texto: "Pregunta para cuándo, ofrece lo del catálogo y cotiza. Lo que el local apaga, el bot no lo ofrece."
        },
        {
          titulo: "El pedido llega al panel",
          texto: "Queda en borrador hasta que entra el comprobante. Si un chat necesita a alguien, el equipo lo toma."
        }
      ],
      ademas: "También maneja el catálogo, los cursos, las campañas y los pedidos cargados a mano."
    },
    funciones: [
      {
        titulo: "Bot",
        items: [
          "Atiende por WhatsApp y Telegram",
          "Busca en el catálogo, cotiza y manda la foto del producto",
          "Carga el pedido con día, franja de retiro, envío y dedicatoria",
          "Inscribe en los cursos",
          "Pasa la conversación a una persona cuando hace falta, con un resumen"
        ]
      },
      {
        titulo: "Panel del equipo",
        items: [
          "Bandeja con todos los chats y los que necesitan atención",
          "Tomar una conversación y responder desde el panel",
          "Pedidos por estado, del borrador a la entrega",
          "Comprobante, cobro, facturación y comanda de cada pedido"
        ]
      },
      {
        titulo: "Catálogo",
        items: [
          "Productos que se prenden y se apagan en el día",
          "La carta que el bot manda cuando se la piden",
          "Cursos con sus turnos",
          "Campañas para fechas especiales"
        ]
      }
    ],
    portada: {
      id: "bandeja",
      titulo: "Bandeja",
      texto: "Cada conversación con lo que respondió el bot, la ficha del cliente y el pedido que se armó.",
      escritorio: img("miska-bandeja"),
      celular: img("miska-cel-bandeja"),
      alt: "Bandeja de Miska Muska: la lista de chats y una conversación en la que el bot le toma a una clienta el pedido de una torta, que aparece al costado como borrador."
    },
    pantallas: [
      {
        id: "pedidos",
        titulo: "Pedidos",
        texto: "Qué hay para hoy, qué falta cobrar y en qué estado está cada pedido.",
        escritorio: img("miska-pedidos"),
        celular: img("miska-cel-pedidos"),
        alt: "Pedidos de Miska Muska con los totales del día y la lista de pedidos, cada uno con su fecha de retiro, lo que se debe y su estado."
      },
      {
        id: "catalogo",
        titulo: "Catálogo",
        texto: "Lo que se apaga acá deja de existir para el bot: no lo ofrece ni lo cotiza.",
        escritorio: img("miska-catalogo"),
        celular: img("miska-cel-catalogo"),
        alt: "Catálogo de Miska Muska con los productos disponibles hoy, cada uno con su precio y un interruptor para apagarlo."
      }
    ],
    metaDescripcion:
      "Cómo es el sistema de Miska Muska, pastelería: un bot con IA que toma pedidos por WhatsApp y un panel con los chats, los pedidos y el catálogo."
  },
  {
    slug: "la-vieja-escuela",
    nombre: "La Vieja Escuela",
    rubro: "Bar café, dos sucursales",
    titular: "Lo que se vende en Fudo le dice a la cocina qué producir.",
    bajada:
      "Stock, producción, compras y envíos entre las dos sucursales, a partir de las ventas de Fudo.",
    problema:
      "Venden con Fudo y una sola cocina produce para los dos locales. Hacía falta que el stock, la producción y las compras salieran de esas ventas, sin cambiar de programa de caja.",
    solucion:
      "Cada producto de la carta sabe qué insumos lleva. Lo vendido en Fudo baja el stock, la cocina ve qué le falta a cada sucursal y el sistema sugiere qué pedir a cada proveedor.",
    historia: {
      problema: "Venden con Fudo y una sola cocina produce para los dos locales.",
      pasos: [
        {
          titulo: "Lo que se vende en Fudo baja del stock",
          texto: "Cada producto de la carta sabe qué lleva. Un café con leche y dos medialunas descuentan leche, café y medialunas."
        },
        {
          titulo: "La cocina sabe qué producir",
          texto: "Ve lo que falta para el mínimo en cada sucursal. Y con lo vendido en las últimas dos semanas, el sistema sugiere qué pedir a cada proveedor."
        }
      ],
      ademas: "También lleva los envíos a la otra sucursal, el fichaje del equipo y los reportes de costos."
    },
    funciones: [
      {
        titulo: "Stock",
        items: [
          "Stock sincronizado con Fudo, en los dos sentidos",
          "Insumos por área, con mínimos y los críticos marcados",
          "Conteo guiado y aviso de faltantes",
          "Consumo de cada insumo según las ventas y las recetas"
        ]
      },
      {
        titulo: "Cocina",
        items: [
          "Qué producir para llegar al mínimo de cada sucursal",
          "Producción cargada desde el celular, con «Lo hice»",
          "Envíos a la otra sucursal y su recepción",
          "Lista de lo que produce la cocina y los mínimos de cada local"
        ]
      },
      {
        titulo: "Compras y equipo",
        items: [
          "Qué pedir a cada proveedor, según el consumo y su día de entrega",
          "Recepción de la mercadería",
          "Ventas y tickets sincronizados desde Fudo",
          "Fichaje del equipo y reportes de costos"
        ]
      }
    ],
    portada: {
      id: "producir",
      titulo: "Qué producir",
      texto: "Lo que falta para el mínimo en cada sucursal, con lo ya producido descontado.",
      escritorio: img("lve-producir"),
      celular: img("lve-cel-producir"),
      alt: "Pantalla Qué producir de La Vieja Escuela: cada producto de la cocina con cuánto falta en cada sucursal y el botón Lo hice."
    },
    pantallas: [
      {
        id: "stock",
        titulo: "Stock",
        texto: "Cada insumo con lo que hay, su mínimo y cuándo se contó por última vez.",
        escritorio: img("lve-stock"),
        celular: img("lve-cel-stock"),
        alt: "Stock de La Vieja Escuela por área, con los insumos bajo el mínimo marcados en rojo y la conexión con Fudo activa."
      },
      {
        id: "envios",
        titulo: "Envíos a la otra sucursal",
        texto: "Qué se mandó, quién lo mandó y si ya llegó.",
        escritorio: img("lve-envios"),
        celular: img("lve-cel-envios"),
        alt: "Envíos de la cocina a la otra sucursal: uno en camino y otro recibido, con el detalle de lo que llevaba cada uno."
      },
      {
        id: "lista",
        titulo: "Lista y mínimos",
        texto: "Lo que produce la cocina y cuánto tiene que haber en cada local.",
        escritorio: img("lve-lista"),
        celular: img("lve-cel-lista"),
        alt: "Lista de productos de la cocina con el mínimo de cada sucursal y lo que falta en cada una."
      }
    ],
    metaDescripcion:
      "Cómo es el sistema de La Vieja Escuela, bar café con dos sucursales: stock conectado con Fudo, qué producir, envíos entre locales y compras."
  },
  {
    slug: "hotel-mediterraneo",
    nombre: "Hotel Mediterráneo",
    rubro: "Hotelería",
    titular: "Recepción, limpieza y caja trabajan sobre la misma información.",
    bajada:
      "Un sistema para manejar el hotel completo, con un asistente que responde y carga reservas.",
    problema:
      "En un hotel, una salida mueve a todos: recepción libera la habitación, limpieza la prepara y caja cierra la cuenta. Hacía falta que cada área viera lo mismo, al mismo tiempo.",
    solucion:
      "Reunimos reservas, habitaciones, limpieza, novedades y cierres de caja en un solo sistema. Cuando un huésped se va, la habitación pasa a limpieza y el equipo lo recibe en el teléfono.",
    historia: {
      problema:
        "Cuando un huésped se va, se mueven todos. Hacía falta que cada área viera lo mismo, al mismo tiempo.",
      pasos: [
        {
          titulo: "Se va un huésped y limpieza ya lo sabe",
          texto: "La tarea llega al teléfono de quien limpia. El tablero muestra qué falta y quién está en cada habitación."
        },
        {
          titulo: "El asistente conoce el hotel",
          texto: "Se le pregunta como a una persona. Busca qué hay libre y ofrece cargar la reserva."
        }
      ],
      ademas: "También maneja tarifas, novedades, cierre de caja por turno y el resumen del mes."
    },
    funciones: [
      {
        titulo: "Recepción",
        items: [
          "Calendario de reservas por habitación",
          "Ingresos y salidas del día",
          "Fichas de huéspedes",
          "Libro de novedades entre turnos",
          "Tarifas por temporada y promociones"
        ]
      },
      {
        titulo: "Limpieza",
        items: [
          "Tablero de habitaciones sucias, en limpieza y listas",
          "Tareas asignadas a cada persona",
          "Aviso en el teléfono cuando se libera una habitación",
          "Registro de cuánto tardó cada una"
        ]
      },
      {
        titulo: "Administración",
        items: [
          "Cierre de caja por turno",
          "Resumen del mes con ingresos, gastos y ocupación",
          "Heladera: stock, ventas y margen",
          "Registro de cambios y permisos por rol"
        ]
      },
      {
        titulo: "Asistente con IA",
        items: [
          "Consulta disponibilidad, huéspedes, pagos y tarifas",
          "Carga reservas y tareas de limpieza, previa confirmación",
          "Respeta los permisos de quien pregunta"
        ]
      }
    ],
    portada: {
      id: "reservas",
      titulo: "Reservas",
      texto: "Todas las habitaciones y los días en una sola vista, con el estado de cada reserva.",
      escritorio: img("hotel-reservas"),
      celular: img("hotel-cel-reservas"),
      alt: "Calendario de reservas del hotel: una fila por habitación y una barra de color por reserva."
    },
    pantallas: [
      {
        id: "habitaciones",
        titulo: "Habitaciones",
        texto: "Cuáles están libres, ocupadas, sucias o en mantenimiento, y quién está en cada una.",
        escritorio: img("hotel-habitaciones"),
        celular: img("hotel-cel-habitaciones"),
        alt: "Estado de las habitaciones del hotel: disponibles, ocupadas, sucias y en mantenimiento."
      },
      {
        id: "limpieza",
        titulo: "Limpieza",
        texto: "Quién está limpiando qué habitación, desde cuándo y cuánto falta.",
        escritorio: img("hotel-limpieza"),
        celular: img("hotel-cel-limpieza"),
        alt: "Tablero de limpieza con las habitaciones pendientes, en limpieza y listas, y el avance de cada persona."
      },
      {
        id: "mes",
        titulo: "Resumen del mes",
        texto: "Cuánto entró, cuánto salió y cuántas habitaciones se ocuparon cada noche.",
        escritorio: img("hotel-mes"),
        celular: img("hotel-cel-mes"),
        alt: "Resumen mensual del hotel con ingresos, gastos, resultado y la ocupación día por día."
      },
      {
        id: "asistente",
        titulo: "Asistente con IA",
        texto: "Se le pregunta como a una persona. Busca en el sistema y ofrece cargar la reserva.",
        escritorio: img("hotel-atlas"),
        celular: img("hotel-cel-atlas"),
        alt: "El asistente Atlas responde qué habitaciones dobles hay libres del viernes al domingo y pregunta a nombre de quién cargar la reserva."
      }
    ],
    metaDescripcion:
      "Cómo es el sistema de Hotel Mediterráneo: reservas, habitaciones, limpieza, cierres de caja y un asistente con IA que conoce el hotel."
  },
  {
    slug: "casa-fe",
    nombre: "Casa Fe",
    rubro: "Estudio de pilates",
    titular: "La alumna reserva desde el celular y el estudio lo ve en su agenda.",
    bajada:
      "Un sistema de gestión para el equipo y un portal para las alumnas, sobre la misma agenda.",
    problema:
      "El estudio estaba por abrir y necesitaba arrancar con todo en orden: cupos por clase, planes mensuales, listas de espera, cobros y el pago a las profesoras.",
    solucion:
      "Hicimos dos caras de un mismo sistema. El equipo maneja agenda, clientas, cobros y caja. Cada alumna entra a su portal, ve los lugares libres y reserva sola.",
    historia: {
      problema:
        "Estaba por abrir y necesitaba arrancar con cupos, planes, esperas y cobros en orden.",
      pasos: [
        {
          titulo: "Reserva sola",
          texto: "La alumna toma el último lugar de las 11. En la agenda del estudio, la clase ya figura llena."
        },
        {
          titulo: "Si alguien cancela, se entera",
          texto: "Estaba en espera para las 9. Se liberó un lugar y el sistema le avisó al teléfono."
        }
      ],
      ademas: "También maneja planes, cobros, caja y el pago a las profesoras."
    },
    funciones: [
      {
        titulo: "Para las alumnas",
        items: [
          "Reserva y cancelación desde el celular",
          "Lista de espera cuando la clase está completa",
          "Horario fijo: elige el día y queda anotada el resto del período",
          "Estado del plan y clases que le quedan",
          "Avisos en el teléfono y por mail"
        ]
      },
      {
        titulo: "Para el equipo",
        items: [
          "Agenda semanal con la ocupación de cada clase",
          "Ficha de cada clienta, con plan, pagos y asistencia",
          "Cobros por medio de pago, promociones y cupones",
          "Caja, gastos y venta de productos",
          "Liquidación de profesoras"
        ]
      },
      {
        titulo: "Para administrar",
        items: [
          "Reportes que se bajan en Excel o PDF",
          "Permisos según el rol: administración, recepción y profesoras",
          "Reglas del estudio, feriados y cuentas configurables sin programar"
        ]
      }
    ],
    documentado: {
      // 31/07/2026 (primer commit) a 29/09/2026 (apertura). El "24 días, de 178
      // requerimientos a un sistema funcionando" que estaba antes en la home no
      // se sostiene: cuando se relevaron, el sistema ya tenía un mes de trabajo.
      dato: "2 meses",
      texto:
        "del primer desarrollo a la apertura del estudio, que arrancó con sus alumnas ya cargadas en el sistema."
    },
    portada: {
      id: "agenda",
      titulo: "Agenda semanal",
      texto: "Cada clase muestra su profesora, los lugares ocupados y si hay gente en espera.",
      escritorio: img("casafe-agenda"),
      celular: img("casafe-cel-admin-agenda"),
      alt: "Agenda semanal de Casa Fe con las clases de cada día, su ocupación sobre ocho lugares y las clases llenas marcadas."
    },
    recorrido: {
      titulo: "Una reserva, de punta a punta",
      bajada: "Lo que hace una alumna desde su teléfono, sin escribirle a nadie.",
      pasos: [
        {
          titulo: "Entra y ve su plan",
          texto: "Cuántas clases le quedan, cuándo vence y qué tiene reservado.",
          imagen: img("casafe-cel-inicio"),
          alt: "Inicio del portal de la alumna: plan activo con 4 de 8 clases usadas y sus dos próximas clases."
        },
        {
          titulo: "Elige día y horario",
          texto: "Ve los lugares libres. Si la clase está completa, se anota en la lista de espera.",
          imagen: img("casafe-cel-reservar"),
          alt: "Pantalla para reservar una clase: horarios del miércoles con lugares libres y botones Reservar o Lista de espera."
        },
        {
          titulo: "Confirma, y lo hace fijo si quiere",
          texto:
            "El sistema le ofrece guardarle ese horario todas las semanas y le dice cuántas clases del plan usa.",
          imagen: img("casafe-cel-confirmar"),
          alt: "Aviso de reserva confirmada que pregunta si quiere ir todos los miércoles a las 10."
        }
      ]
    },
    pantallas: [
      {
        id: "inicio",
        titulo: "Inicio del equipo",
        texto: "Clases de hoy, lugares libres, cuotas pendientes y la plata del mes.",
        escritorio: img("casafe-dashboard"),
        celular: img("casafe-cel-admin-dashboard"),
        alt: "Panel de inicio de Casa Fe con clientas activas, clases de hoy, ingresos del mes y pagos pendientes."
      },
      {
        id: "clientas",
        titulo: "Clientas",
        texto: "Quién tiene el plan activo, quién está por vencer y cuántas clases le quedan.",
        escritorio: img("casafe-alumnos"),
        celular: img("casafe-cel-admin-alumnos"),
        alt: "Listado de clientas con el estado de su membresía y las clases restantes de cada plan."
      },
      {
        id: "asistencia",
        titulo: "Reservas y asistencia",
        texto: "La lista de cada clase, para tomar asistencia en el momento.",
        escritorio: img("casafe-reservas"),
        celular: img("casafe-cel-admin-reservas"),
        alt: "Reservas del día agrupadas por clase, con el botón para tomar asistencia."
      }
    ],
    metaDescripcion:
      "Cómo es el sistema de Casa Fe, estudio de pilates: agenda con cupos, reservas desde el celular, planes, cobros y pago a profesoras."
  },
  {
    slug: "malala",
    nombre: "Malala",
    rubro: "Salón de belleza, dos sucursales",
    titular: "Cada venta ya sabe cuánto va para el salón y cuánto para quien atendió.",
    bajada: "Ventas, caja, comisiones y stock de dos sucursales en un solo sistema.",
    problema:
      "Trabajaban con un Excel conectado a AppSheet. Necesitaban un control real del stock, comisiones calculadas venta por venta y reportes confiables de las dos sucursales.",
    solucion:
      "Cada ticket registra el servicio, quién lo hizo y cómo se pagó. Con eso el sistema calcula la comisión, descuenta los insumos y arma la caja del día y la liquidación de la semana.",
    historia: {
      problema:
        "Venían de un Excel conectado a AppSheet y necesitaban comisiones, stock y reportes confiables.",
      pasos: [
        {
          titulo: "La comisión sale del ticket",
          texto: "Se elige quién hizo el trabajo y el reparto aparece solo, venta por venta."
        },
        {
          titulo: "La semana ya está sumada",
          texto: "Lo de cada profesional se acumula hasta el día de pago, sin planillas aparte."
        }
      ],
      ademas: "También maneja caja diaria, gastos y el stock de las dos sucursales."
    },
    funciones: [
      {
        titulo: "Ventas y caja",
        items: [
          "Tickets con varios servicios, productos y medios de pago",
          "Promociones, descuentos y gift cards",
          "Caja diaria por cuenta y por sucursal, con cierre",
          "Gastos, con la foto del comprobante"
        ]
      },
      {
        titulo: "Equipo",
        items: [
          "Comisión por servicio y por persona",
          "Servicios repartidos entre dos profesionales",
          "Liquidaciones con anticipos y descuentos",
          "Permisos por rol y por sucursal"
        ]
      },
      {
        titulo: "Stock y reportes",
        items: [
          "Descuento de insumos según la receta de cada servicio",
          "Conteo, reposición y lista de compras",
          "Rentabilidad por servicio, rendimiento por persona y flujo de caja",
          "Conexión con Claude o ChatGPT para consultar los datos, solo lectura"
        ]
      }
    ],
    portada: {
      id: "venta",
      titulo: "Nueva venta",
      texto: "Al elegir el servicio y la profesional, el reparto del ticket aparece solo.",
      escritorio: img("malala-nueva"),
      celular: img("malala-cel-nueva"),
      alt: "Pantalla de nueva venta de Malala: un servicio cargado, su precio y el reparto entre la profesional y el local."
    },
    pantallas: [
      {
        id: "liquidaciones",
        titulo: "Liquidaciones",
        texto: "Cuánto hay que pagarle a cada una desde el último pago, y lo que ya se pagó.",
        escritorio: img("malala-liquidaciones"),
        celular: img("malala-cel-liquidaciones"),
        alt: "Liquidaciones de Malala con la comisión acumulada de cada profesional y el total a pagar."
      },
      {
        id: "caja",
        titulo: "Caja diaria",
        texto: "Lo que debería haber en efectivo y en el banco, movimiento por movimiento.",
        escritorio: img("malala-caja"),
        celular: img("malala-cel-caja"),
        alt: "Caja diaria de Malala con el saldo inicial, los ingresos, los egresos y el saldo esperado de cada cuenta."
      },
      {
        id: "stock",
        titulo: "Stock",
        texto: "Qué queda en cada sucursal, cuánto vale y qué hay que reponer.",
        escritorio: img("malala-stock"),
        celular: img("malala-cel-stock"),
        alt: "Stock de Malala con el valor total, los insumos con stock bajo y el detalle de cada uno."
      },
      {
        id: "rendimiento",
        titulo: "Rendimiento por persona",
        texto: "Servicios, facturación y comisiones de cada profesional en el período.",
        escritorio: img("malala-empleadas"),
        celular: img("malala-cel-empleadas"),
        alt: "Reporte de rendimiento por profesional con servicios, facturado, comisiones y neto del negocio."
      }
    ],
    metaDescripcion:
      "Cómo es el sistema de Malala, salón de belleza con dos sucursales: ventas, comisiones por ticket, caja diaria, stock y liquidaciones."
  }
];

export const getCaso = (slug: string) => casos.find((caso) => caso.slug === slug);

/** Va al pie de cada pantalla o grupo de pantallas. */
export const notaCapturas = "Pantallas del sistema, con datos de ejemplo.";
