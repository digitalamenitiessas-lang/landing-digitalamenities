import Image from "next/image";

type CelularProps = {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

/** Captura de celular (780×1600) dentro de un marco de teléfono. */
export function Celular({ src, alt, sizes = "280px", className, priority }: CelularProps) {
  return (
    <div className={["celular", className].filter(Boolean).join(" ")}>
      <Image src={src} alt={alt} width={780} height={1600} sizes={sizes} priority={priority} />
    </div>
  );
}
