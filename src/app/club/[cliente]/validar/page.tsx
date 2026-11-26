import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { ClubValidar } from "@/components/club-validar";
import { obtenerClub } from "@/data/club";
import { nombreCookie, sesionValida } from "@/lib/club-auth";

type PageProps = {
  params: Promise<{ cliente: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { cliente } = await params;
  const club = obtenerClub(cliente);

  return {
    title: { absolute: club ? `Canjes · ${club.nombre}` : "Canjes" },
    robots: { index: false, follow: false }
  };
}

export default async function ValidarPage({ params }: PageProps) {
  const { cliente } = await params;
  const club = obtenerClub(cliente);

  if (!club) {
    notFound();
  }

  const galletas = await cookies();
  const autorizado = sesionValida(club.slug, galletas.get(nombreCookie(club.slug))?.value);

  return (
    <main
      className="club-page club-page-staff"
      style={
        {
          "--club-acento": club.acento,
          "--club-acento-texto": club.acentoTexto
        } as React.CSSProperties
      }
    >
      <div className="club-caja">
        <header className="club-encabezado club-encabezado-staff">
          <span className="club-kicker">{club.nombre}</span>
          <h1>Canje de beneficios</h1>
          <p>Pedile el código al cliente y confirmá acá.</p>
        </header>

        <ClubValidar club={club} autorizadoInicial={autorizado} />
      </div>
    </main>
  );
}
