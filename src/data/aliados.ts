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

/**
 * Posibles aliados y lo que gana cada uno (fuente: "REGISTRO GRUPAL - AGROFERIA (5)").
 * Son propuestas, no alianzas firmadas.
 */
export interface PosibleAliado {
  producto: string;
  nombre: string;
  /** Una línea: lo que recibe Agroferia. */
  agroferia: string;
  /** Lo que obtiene el aliado, en frases cortas. */
  obtiene: { icono: 'store' | 'heart' | 'award' | 'users' | 'sprout'; texto: string }[];
}

export const posibles: PosibleAliado[] = [
  {
    producto: 'Arequipe',
    nombre: 'Levapan',
    agroferia: 'Arequipe de repostería con ficha técnica, listo y con envío a todo el país.',
    obtiene: [
      { icono: 'store', texto: 'Un cliente nuevo con compras recurrentes' },
      { icono: 'heart', texto: 'Su ingrediente en un producto de mujeres campesinas, con origen trazable' },
      { icono: 'sprout', texto: 'Aprende cómo lo usa una organización rural' },
    ],
  },
  {
    producto: 'Dulce de guayaba',
    nombre: 'Fruticol',
    agroferia: 'Varias presentaciones para escalar de a poco, con ingredientes del Valle.',
    obtiene: [
      { icono: 'store', texto: 'Un pedido pequeño que puede crecer con la línea' },
      { icono: 'heart', texto: 'Su guayaba llega a ciclistas de la zona con sello campesino' },
      { icono: 'award', texto: 'Reputación ligada a lo sostenible y local' },
    ],
  },
  {
    producto: 'Panelita de leche',
    nombre: 'Dulces Rinconcito',
    agroferia: 'Panelita con registro sanitario y ficha técnica, de 10 a 250 g y 60 días de vida útil.',
    obtiene: [
      { icono: 'store', texto: 'Una compra por volumen' },
      { icono: 'heart', texto: 'Su panelita junto al queso de una asociación campesina' },
      { icono: 'users', texto: 'Alianza con otra forma de producir y repartir el valor' },
    ],
  },
  {
    producto: 'Granola',
    nombre: 'Granero local',
    agroferia: 'Compra cercana, sin fletes y por costal.',
    obtiene: [
      { icono: 'store', texto: 'Una venta recurrente y segura' },
      { icono: 'heart', texto: 'De proveedor anónimo a aliado visible de su zona' },
      { icono: 'users', texto: 'Parte de una propuesta que los vecinos reconocen' },
    ],
  },
];
