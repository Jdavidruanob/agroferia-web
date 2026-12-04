/**
 * Estado de la cuenta de puntos en el navegador, compartido entre "Mis puntos" y el mapa.
 * Solo habla con /api/cuenta y /api/puntos; no conoce los códigos.
 */
export interface Estado {
  nombre: string;
  celular: string;
  puntos: number;
  meta: number;
  canjes: string[];
  premio: { codigo: string; fecha: string } | null;
}

type Oyente = (e: Estado | null, listo: boolean) => void;

let estado: Estado | null = null;
let listo = true;
let cargado = false;
const oyentes = new Set<Oyente>();

export const estadoActual = () => estado;

export function suscribir(f: Oyente) {
  oyentes.add(f);
  if (cargado) f(estado, listo);
}

function publicar(e: Estado | null) {
  estado = e;
  cargado = true;
  oyentes.forEach((f) => f(estado, listo));
}

export async function api(ruta: 'cuenta' | 'puntos', cuerpo: Record<string, unknown>) {
  let r: Response;
  try {
    r = await fetch(`/api/${ruta}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
      credentials: 'same-origin',
    });
  } catch {
    throw new Error('Sin conexión. Revisa tu señal e inténtalo de nuevo.');
  }
  const datos = await r.json().catch(() => ({}));
  if (r.status === 401 && ruta === 'puntos') publicar(null);
  if (!r.ok) throw new Error(datos.error ?? 'Algo salió mal. Inténtalo de nuevo.');
  if ('usuario' in datos) publicar(datos.usuario);
  return datos;
}

let pedido: Promise<void> | null = null;
export function cargar() {
  pedido ??= fetch('/api/cuenta', { credentials: 'same-origin' })
    .then((r) => r.json())
    .then((d) => {
      listo = d.listo !== false;
      publicar(d.usuario ?? null);
    })
    .catch(() => {
      listo = false;
      publicar(null);
    });
  return pedido;
}
