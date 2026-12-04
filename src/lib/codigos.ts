/**
 * Códigos impresos en los empaques. Solo se usan en el servidor: nunca importar este archivo
 * desde un componente o un <script> del navegador.
 *
 * Códigos de 8 letras mayúsculas (sin I ni O, para no confundirlas con 1 y 0), en el mismo
 * estilo de KANKDFCX, que es el que trae el diseño del empaque del batido. Cada producto tiene el
 * suyo; hay que imprimir cada código en el empaque de su producto (el diseño del vaso de yogur de
 * frutas debe cambiar KANKDFCX por SVSASYUX). Un mismo código vale una sola vez por cuenta.
 */
export const codigos: Record<string, string> = {
  BKEQZDMM: 'snack-panelita-quesillo',
  PVDVSJCD: 'snack-queso-relleno',
  UMFYZYCF: 'doypack-yogur-griego',
  XFBLRMVV: 'cuchareable',
  SVSASYUX: 'yogur-frutas-temporada',
  KANKDFCX: 'batido-smoothie',
};

/** Mayúsculas, sin espacios ni guiones. */
export const normalizarCodigo = (c: unknown) =>
  String(c ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .slice(0, 20);
