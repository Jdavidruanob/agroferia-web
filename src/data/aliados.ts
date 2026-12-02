/**
 * Panorama de aliados por necesidad (fuente: "REGISTRO GRUPAL - AGROFERIA", 2 págs.).
 * No son aliados confirmados: son los proveedores que Agroferia está buscando para sus productos.
 * Las fotos en src/assets/aliados/ son de referencia del documento original.
 * `productos` usa los slugs de src/data/productos.ts.
 */
export interface Necesidad {
  id: string;
  titulo: string;
  /** Aliado que se busca. */
  busca: string;
  /** Productos que lo necesitan. */
  productos: string[];
}

export const necesidades: Necesidad[] = [
  {
    id: 'complementarios',
    titulo: 'Productos complementarios',
    busca: 'Proveedores de alimentos.',
    productos: ['snack-queso-relleno', 'snack-panelita-quesillo', 'cuchareable'],
  },
  {
    id: 'empacado-vacio',
    titulo: 'Empacado al vacío',
    busca: 'Servicio de empacado al vacío.',
    productos: ['snack-queso-relleno', 'snack-panelita-quesillo', 'queso-campesino', 'quesillo'],
  },
  {
    id: 'vasos-ecologicos',
    titulo: 'Vasos ecológicos para consumo inmediato',
    busca: 'Proveedor de vasos de cartón o compostables con tapa.',
    productos: ['batido-smoothie', 'yogur-frutas-temporada'],
  },
  {
    id: 'envases-tarro',
    titulo: 'Envases tipo tarro con tapa',
    busca: 'Proveedores de envases.',
    productos: ['postres', 'cuchareable'],
  },
  {
    id: 'botellas-yogur',
    titulo: 'Botellas para yogur',
    busca: 'Proveedor de botellas plásticas para lácteos.',
    productos: ['yogur-natural-frutas', 'yogur-griego-artesanal'],
  },
  {
    id: 'doypack-tubo',
    titulo: 'Doypack tipo tubo',
    busca: 'Fabricante de bolsas flexibles con boquilla, en formato alto y angosto.',
    productos: ['doypack-yogur-griego'],
  },
  {
    id: 'termos-plegables',
    titulo: 'Termos plegables personalizados',
    busca: 'Proveedor de artículos promocionales o importador de termos de silicona, con personalización de la manilla.',
    productos: ['termo-plegable'],
  },
];
