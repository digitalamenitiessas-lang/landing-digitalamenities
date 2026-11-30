import { AnotadorTruco } from "@/components/herramientas/anotador-truco";
import { AyudasTruco } from "@/components/herramientas/ayudas-truco";
import { metadataDeHerramienta, ToolPage } from "@/components/herramientas/tool-page";

const SLUG = "anotador-de-truco";

export const metadata = metadataDeHerramienta(SLUG);

export default function AnotadorDeTrucoPage() {
  return (
    <ToolPage
      slug={SLUG}
      title={
        <>
          Anotador de <strong>truco.</strong>
        </>
      }
      extra={<AyudasTruco />}
      lead="Para anotar la partida desde el celular, sin papel ni birome. A 15 o a 30, con malas y buenas, y con las ayudas a mano por si alguien no se acuerda cuánto vale un real envido."
      pasos={[
        "Elegí si la partida es a 15 o a 30 y, si querés, cambiale el nombre a cada equipo.",
        "Tocá +1 en el equipo que se lleva los puntos: un truco querido son 2 toques, un envido son 2, y así.",
        "Si te equivocaste, «Deshacer el último punto» vuelve atrás. Cuando alguien llega, te avisa quién ganó.",
        "La partida queda guardada: si cerrás la página, al volver sigue donde estaba."
      ]}
      preguntas={[
        {
          pregunta: "¿Qué son las malas y las buenas?",
          respuesta:
            "En la partida a 30, los primeros 15 puntos son las malas y los siguientes 15 son las buenas. El anotador te muestra en cuáles está cada equipo."
        },
        {
          pregunta: "¿Hay que descargar algo?",
          respuesta:
            "No. Funciona en el navegador del celular. Si lo usás seguido, podés agregarlo a la pantalla de inicio desde el menú del navegador."
        },
        {
          pregunta: "¿Se apaga la pantalla mientras jugamos?",
          respuesta:
            "En los celulares que lo permiten, la opción «Mantener la pantalla prendida» evita que se apague mientras el anotador está abierto."
        }
      ]}
    >
      <AnotadorTruco />
    </ToolPage>
  );
}
