/**
 * Sistema de puntos de la ruta Pal' Arranque.
 *
 * Cada empaque trae impresos sus puntos y un código (p. ej. KANKDFCX). Al canjear el código en
 * "Mis puntos", el usuario suma los puntos y se abre la bandera de esa parada en el mapa.
 * El premio se reclama con las 6 banderas abiertas.
 *
 * El orden es el de las paradas del mapa (puntos 2 a 7). Los puntos son los impresos en cada empaque.
 * Los códigos no están aquí (este archivo llega al navegador): están en src/lib/codigos.ts.
 */
export interface ProductoRuta {
  slug: string;
  puntos: number;
}

export const productosRuta: ProductoRuta[] = [
  { slug: 'snack-panelita-quesillo', puntos: 5 },
  { slug: 'snack-queso-relleno', puntos: 10 },
  { slug: 'doypack-yogur-griego', puntos: 15 },
  { slug: 'cuchareable', puntos: 20 },
  { slug: 'yogur-frutas-temporada', puntos: 30 },
  { slug: 'batido-smoothie', puntos: 30 },
];

/** Puntos necesarios para el premio: todas las paradas (110). */
export const META_PUNTOS = productosRuta.reduce((s, p) => s + p.puntos, 0);
