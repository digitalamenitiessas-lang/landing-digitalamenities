import qrcode from "qrcode-generator";

export const MARGEN = 4; // módulos de borde blanco que pide el estándar

/** El QR como un solo trazo de SVG, en módulos de 1×1. */
export function matrizQr(texto: string) {
  // El link ya viene codificado con %XX: es todo ASCII, así que el modo Byte
  // por defecto de la librería alcanza.
  const qr = qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) d += `M${x + MARGEN} ${y + MARGEN}h1v1h-1z`;
    }
  }
  return { n, d };
}
