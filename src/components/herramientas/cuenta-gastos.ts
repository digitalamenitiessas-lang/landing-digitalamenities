/** La cuenta de Dividir gastos, sin interfaz: la usan la herramienta y la home. */

/**
 * Lee montos como los escribe la gente en Argentina: "12.500", "12500",
 * "1.234,50", "$ 3000". Vacío es 0; algo que no es número es NaN.
 */
export function leerMonto(texto: string): number {
  const limpio = texto.replace(/[\s$]/g, "");
  if (!limpio) return 0;
  let n: number;
  if (limpio.includes(",")) n = Number(limpio.replace(/\./g, "").replace(",", "."));
  else if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) n = Number(limpio.replace(/\./g, ""));
  else n = Number(limpio);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

export const pesos = (centavos: number) =>
  `$ ${new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: centavos % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(centavos / 100)}`;

type Transferencia = { de: string; a: string; centavos: number };

/**
 * Quién le transfiere a quién. Todo en centavos enteros para que no queden
 * restos de coma flotante. El reparto es parejo y los centavos que sobran van
 * a los primeros de la lista. Después se cruza al que más debe con al que más
 * le deben: así salen pocas transferencias (a lo sumo una menos que personas).
 */
export function calcular(personas: { nombre: string; centavos: number }[], redondearA = 1) {
  const n = personas.length;
  const total = personas.reduce((t, p) => t + p.centavos, 0);
  const base = Math.floor(total / n);
  const resto = total - base * n;
  const saldos = personas.map((p, i) => ({ nombre: p.nombre, saldo: p.centavos - (base + (i < resto ? 1 : 0)) }));

  const deudores = saldos.filter((s) => s.saldo < 0).map((s) => ({ ...s, saldo: -s.saldo }));
  const acreedores = saldos.filter((s) => s.saldo > 0).map((s) => ({ ...s }));
  deudores.sort((a, b) => b.saldo - a.saldo);
  acreedores.sort((a, b) => b.saldo - a.saldo);

  const transferencias: Transferencia[] = [];
  let i = 0;
  let j = 0;
  while (i < deudores.length && j < acreedores.length) {
    const monto = Math.min(deudores[i].saldo, acreedores[j].saldo);
    const redondeado = Math.round(monto / redondearA) * redondearA;
    if (redondeado > 0) transferencias.push({ de: deudores[i].nombre, a: acreedores[j].nombre, centavos: redondeado });
    deudores[i].saldo -= monto;
    acreedores[j].saldo -= monto;
    if (deudores[i].saldo === 0) i++;
    if (acreedores[j].saldo === 0) j++;
  }

  return { total, porPersona: total / n, transferencias };
}
