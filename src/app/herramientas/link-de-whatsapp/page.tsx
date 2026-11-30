import { LinkWhatsApp } from "@/components/herramientas/link-whatsapp";
import { metadataDeHerramienta, ToolPage } from "@/components/herramientas/tool-page";

const SLUG = "link-de-whatsapp";

export const metadata = metadataDeHerramienta(SLUG);

export default function LinkDeWhatsAppPage() {
  return (
    <ToolPage
      slug={SLUG}
      title={
        <>
          Link de WhatsApp <strong>y código QR.</strong>
        </>
      }
      lead="Para que tus clientes te escriban con un toque: armá el link con un mensaje ya escrito y descargá el QR para la vidriera, el menú o las tarjetas."
      pasos={[
        "Elegí el país y escribí tu número de WhatsApp, con el código de área.",
        "Si querés, escribí el mensaje que le va a aparecer a quien toque el link, por ejemplo «Hola, quiero hacer un pedido».",
        "Copiá el link para tu Instagram o tus redes, o descargá el QR para imprimir.",
        "Tocá «Probarlo» para ver que abra bien tu chat antes de imprimir."
      ]}
      preguntas={[
        {
          pregunta: "¿El QR vence?",
          respuesta:
            "No. El QR tiene adentro el link a tu número, sin pasar por ningún servidor nuestro: funciona mientras ese número tenga WhatsApp."
        },
        {
          pregunta: "¿Cómo escribo un número de Argentina?",
          respuesta:
            "Con el código de área y el número, por ejemplo 381 412-3456 o 11 1234-5678. Si lo escribís con 0 y 15, el generador los saca solo."
        },
        {
          pregunta: "¿Sirve para WhatsApp Business?",
          respuesta: "Sí, funciona igual con WhatsApp y con WhatsApp Business."
        }
      ]}
    >
      <LinkWhatsApp />
    </ToolPage>
  );
}
