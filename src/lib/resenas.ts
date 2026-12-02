/**
 * Almacén de reseñas de Pal' Arranque.
 *
 * Producción (Vercel): Upstash Redis por REST. Se activa con las variables de entorno
 *   UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN
 *   (o KV_REST_API_URL y KV_REST_API_TOKEN, si se conectó desde Storage en Vercel).
 * Desarrollo: archivo .data/resenas.json (no se sube al repositorio).
 * Sin ninguna de las dos, la lectura devuelve lista vacía y la escritura avisa que falta configurar.
 */
import { promises as fs } from 'node:fs';
import { randomUUID } from 'node:crypto';

export interface Resena {
  id: string;
  nombre: string;
  calificacion: number;
  texto: string;
  fecha: string;
}

const CLAVE = 'agroferia:resenas';
const MAX = 200;
const env = (k: string) => (import.meta.env as Record<string, string | undefined>)[k] ?? process.env[k];

const redis = () => {
  const url = env('UPSTASH_REDIS_REST_URL') ?? env('KV_REST_API_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN') ?? env('KV_REST_API_TOKEN');
  return url && token ? { url, token } : null;
};

async function cmd(c: { url: string; token: string }, args: (string | number)[]) {
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`Redis ${r.status}`);
  return ((await r.json()) as { result: unknown }).result;
}

const ARCHIVO = '.data/resenas.json';
const leerArchivo = async (): Promise<Resena[]> => {
  try {
    return JSON.parse(await fs.readFile(ARCHIVO, 'utf8'));
  } catch {
    return [];
  }
};

export const almacenConfigurado = () => !!redis() || import.meta.env.DEV;

export async function listar(limite = 60): Promise<Resena[]> {
  const c = redis();
  if (c) {
    const filas = (await cmd(c, ['LRANGE', CLAVE, 0, limite - 1])) as string[];
    return filas.map((f) => JSON.parse(f) as Resena);
  }
  if (import.meta.env.DEV) return (await leerArchivo()).slice(0, limite);
  return [];
}

export async function guardar(datos: Omit<Resena, 'id' | 'fecha'>): Promise<Resena> {
  const r: Resena = { id: randomUUID(), fecha: new Date().toISOString(), ...datos };
  const c = redis();
  if (c) {
    await cmd(c, ['LPUSH', CLAVE, JSON.stringify(r)]);
    await cmd(c, ['LTRIM', CLAVE, 0, MAX - 1]);
    return r;
  }
  if (import.meta.env.DEV) {
    const todas = await leerArchivo();
    todas.unshift(r);
    await fs.mkdir('.data', { recursive: true });
    await fs.writeFile(ARCHIVO, JSON.stringify(todas.slice(0, MAX), null, 2));
    return r;
  }
  throw new Error('sin-almacen');
}
