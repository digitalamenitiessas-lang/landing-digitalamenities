import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { ClubForm } from "@/components/club-form";
import { clubes, obtenerClub } from "@/data/club";

type PageProps = {
  params: Promise<{ cliente: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return clubes.map((club) => ({ cliente: club.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { cliente } = await params;
  const club = obtenerClub(cliente);

  if (!club) {
    return { title: { absolute: "Club no encontrado" } };
  }

  return {
    // absolute: esta pantalla es de la marca del cliente, no de Digital
    // Amenities, así que no lleva el sufijo del sitio.
    title: { absolute: `${club.nombre} · ${club.titulo}` },
    description: club.bajada,
    // Es el destino de un QR, no una página para buscar en Google.
    robots: { index: false, follow: false }
  };
}

function primerValor(valor: string | string[] | undefined): string {
  if (Array.isArray(valor)) {
    return valor[0] ?? "";
  }

  return valor ?? "";
}

export default async function ClubPage({ params, searchParams }: PageProps) {
  const { cliente } = await params;
  const club = obtenerClub(cliente);

  if (!club) {
    notFound();
  }

  const query = await searchParams;
  // El QR trae de dónde se escaneó: ?s=<sucursal>&p=<lugar>
  const sucursal = primerValor(query.s).slice(0, 40);
  const origen = primerValor(query.p).slice(0, 40);

  return (
    <main
      className="club-page"
      style={
        {
          "--club-acento": club.acento,
          "--club-acento-texto": club.acentoTexto
        } as React.CSSProperties
      }
    >
      <div className="club-caja">
        <header className="club-encabezado">
          <span className="club-logo">
            <Image src={club.logo} alt={club.logoAlt} fill sizes="120px" className="contain-logo" />
          </span>
          <h1>{club.titulo}</h1>
          <p>{club.bajada}</p>
        </header>

        <p className="club-beneficio">{club.beneficio}</p>

        <ClubForm club={club} sucursalInicial={sucursal} origen={origen} />
      </div>

      <p className="club-pie">
        {club.contacto ?? club.nombre} · sistema por{" "}
        <a href="https://digitalamenities.com.ar" target="_blank" rel="noreferrer">
          Digital Amenities
        </a>
      </p>
    </main>
  );
}
