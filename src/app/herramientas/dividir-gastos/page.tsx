import { DividirGastos } from "@/components/herramientas/dividir-gastos";
import { metadataDeHerramienta, ToolPage } from "@/components/herramientas/tool-page";

const SLUG = "dividir-gastos";

export const metadata = metadataDeHerramienta(SLUG);

export default function DividirGastosPage() {
  return (
    <ToolPage
      slug={SLUG}
      title={
        <>
          ¿Quién le debe <strong>a quién?</strong>
        </>
      }
      lead="Para el asado, la juntada o el viaje: cargás lo que puso cada uno y te dice quién le transfiere a quién, con la menor cantidad de transferencias."
      pasos={[
        "Anotá a cada persona y cuánto puso. Si alguien no puso nada, va igual con $ 0.",
        "Abajo aparece el total, cuánto le toca a cada uno y las transferencias que hay que hacer.",
        "Tocá «Mandar al grupo de WhatsApp» y elegí el grupo: el resumen va listo para pegar."
      ]}
      preguntas={[
        {
          pregunta: "¿Cómo calcula las transferencias?",
          respuesta:
            "Suma todo, lo divide en partes iguales y cruza al que más debe con al que más le deben. Así salen menos transferencias que si cada uno le pagara a cada uno."
        },
        {
          pregunta: "¿Puedo escribir los montos con puntos?",
          respuesta: "Sí: 12.500, 12500 y 12.500,50 se leen bien."
        },
        {
          pregunta: "¿Para qué sirve redondear a $ 100?",
          respuesta:
            "Para no andar transfiriendo $ 4.167,33: redondea cada transferencia a los $ 100 más cercanos. Puede quedar alguna diferencia chica."
        }
      ]}
    >
      <DividirGastos />
    </ToolPage>
  );
}
