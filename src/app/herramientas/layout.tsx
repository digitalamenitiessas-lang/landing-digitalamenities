import type { ReactNode } from "react";

import { ContactModal } from "@/components/contact-modal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HerramientasLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Ir al contenido
      </a>
      {/* Ancla de "Volver arriba" del footer. */}
      <span id="top" />

      <SiteHeader />
      <ContactModal />

      <main id="contenido" className="tools-main">
        {children}
      </main>

      <SiteFooter />
    </>
  );
}
