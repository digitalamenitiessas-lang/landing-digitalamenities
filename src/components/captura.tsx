import { getImageProps } from "next/image";

type CapturaProps = {
  /** Captura de escritorio, 1920×1200. */
  escritorio: string;
  /** La misma pantalla en el celular, 780×1600. */
  celular?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
};

/**
 * Pantalla de un sistema. Una captura de escritorio achicada a 340px no se lee:
 * bajo 640px se muestra la misma pantalla tal como se ve en el teléfono.
 */
export function Captura({ escritorio, celular, alt, sizes, priority = false }: CapturaProps) {
  const comunes = { alt, sizes, priority, loading: priority ? undefined : ("lazy" as const) };
  const { props: grande } = getImageProps({ ...comunes, src: escritorio, width: 1920, height: 1200 });

  // next/image no sabe elegir otra imagen según el ancho de pantalla: por eso el
  // <picture> con los datos optimizados que devuelve getImageProps.
  /* eslint-disable @next/next/no-img-element */
  if (!celular) {
    return <img {...grande} alt={alt} className="captura" />;
  }

  const { props: chica } = getImageProps({
    ...comunes,
    sizes: "80vw",
    src: celular,
    width: 780,
    height: 1600
  });

  return (
    <picture>
      <source
        media="(max-width: 639px)"
        srcSet={chica.srcSet}
        sizes={chica.sizes}
        width={780}
        height={1600}
      />
      <img {...grande} alt={alt} className="captura captura-doble" />
    </picture>
  );
}
