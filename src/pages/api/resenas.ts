import type { APIRoute } from 'astro';
import { almacenConfigurado, guardar, listar } from '../../lib/resenas';

export const prerender = false;

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

// Límite sencillo por IP (por instancia del servidor): una reseña cada 30 segundos.
const ultimas = new Map<string, number>();

const limpiar = (t: unknown, max: number) =>
  String(t ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

export const GET: APIRoute = async () => {
  try {
    return json({ configurado: almacenConfigurado(), resenas: await listar() });
  } catch {
    return json({ configurado: false, resenas: [] });
  }
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await request.json();
  } catch {
    return json({ error: 'Datos no válidos.' }, 400);
  }

  // Campo trampa para bots: las personas no lo ven ni lo llenan.
  if (cuerpo.sitio) return json({ ok: true });

  const nombre = limpiar(cuerpo.nombre, 40);
  const texto = limpiar(cuerpo.texto, 600);
  const calificacion = Math.round(Number(cuerpo.calificacion));
  if (nombre.length < 2) return json({ error: 'Escribe tu nombre (mínimo 2 letras).' }, 400);
  if (texto.length < 10) return json({ error: 'Cuéntanos un poco más (mínimo 10 letras).' }, 400);
  if (!(calificacion >= 1 && calificacion <= 5)) return json({ error: 'Elige de 1 a 5 estrellas.' }, 400);

  const ip = clientAddress ?? 'desconocida';
  const ahora = Date.now();
  if (ahora - (ultimas.get(ip) ?? 0) < 30_000) return json({ error: 'Espera un momento antes de enviar otra reseña.' }, 429);

  try {
    const resena = await guardar({ nombre, calificacion, texto });
    ultimas.set(ip, ahora);
    return json({ ok: true, resena }, 201);
  } catch (e) {
    if (e instanceof Error && e.message === 'sin-almacen') {
      return json({ error: 'Las reseñas aún no están activadas en este sitio.' }, 503);
    }
    return json({ error: 'No pudimos guardar tu reseña. Inténtalo de nuevo.' }, 500);
  }
};
