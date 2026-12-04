/**
 * Almacén clave-valor para cuentas, sesiones y puntos.
 *
 * Producción (Vercel): Upstash Redis por REST, con las mismas variables que las reseñas
 *   UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN (o KV_REST_API_URL y KV_REST_API_TOKEN).
 * Desarrollo: archivo .data/cuentas.json (no se sube al repositorio).
 * Sin ninguna de las dos, escribir lanza el error 'sin-almacen'.
 */
import { promises as fs } from 'node:fs';

const env = (k: string) => (import.meta.env as Record<string, string | undefined>)[k] ?? process.env[k];

const redis = () => {
  const url = env('UPSTASH_REDIS_REST_URL') ?? env('KV_REST_API_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN') ?? env('KV_REST_API_TOKEN');
  return url && token ? { url, token } : null;
};

async function cmd(args: (string | number)[]) {
  const c = redis()!;
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`Redis ${r.status}`);
  return ((await r.json()) as { result: unknown }).result;
}

// ---------- Desarrollo: archivo JSON con vencimiento opcional por clave ----------
const ARCHIVO = '.data/cuentas.json';
type Fila = { v: string; exp?: number };
let cola: Promise<unknown> = Promise.resolve();
const enCola = <T>(f: () => Promise<T>): Promise<T> => {
  const p = cola.then(f, f);
  cola = p.catch(() => {});
  return p;
};
const leerArchivo = async (): Promise<Record<string, Fila>> => {
  try {
    return JSON.parse(await fs.readFile(ARCHIVO, 'utf8'));
  } catch {
    return {};
  }
};
const guardarArchivo = async (d: Record<string, Fila>) => {
  await fs.mkdir('.data', { recursive: true });
  await fs.writeFile(ARCHIVO, JSON.stringify(d, null, 2));
};

export const almacenListo = () => !!redis() || import.meta.env.DEV;

export async function leer<T>(clave: string): Promise<T | null> {
  if (redis()) {
    const v = (await cmd(['GET', clave])) as string | null;
    return v ? (JSON.parse(v) as T) : null;
  }
  if (!import.meta.env.DEV) return null;
  const d = await leerArchivo();
  const f = d[clave];
  if (!f || (f.exp && f.exp < Date.now())) return null;
  return JSON.parse(f.v) as T;
}

export async function escribir(clave: string, valor: unknown, segundos?: number) {
  const v = JSON.stringify(valor);
  if (redis()) {
    await cmd(segundos ? ['SET', clave, v, 'EX', segundos] : ['SET', clave, v]);
    return;
  }
  if (!import.meta.env.DEV) throw new Error('sin-almacen');
  await enCola(async () => {
    const d = await leerArchivo();
    d[clave] = { v, ...(segundos ? { exp: Date.now() + segundos * 1000 } : {}) };
    await guardarArchivo(d);
  });
}

/** Escribe solo si la clave no existe. Devuelve false si ya existía. */
export async function crear(clave: string, valor: unknown): Promise<boolean> {
  const v = JSON.stringify(valor);
  if (redis()) return (await cmd(['SET', clave, v, 'NX'])) === 'OK';
  if (!import.meta.env.DEV) throw new Error('sin-almacen');
  return enCola(async () => {
    const d = await leerArchivo();
    if (d[clave]) return false;
    d[clave] = { v };
    await guardarArchivo(d);
    return true;
  });
}

export async function borrar(clave: string) {
  if (redis()) {
    await cmd(['DEL', clave]);
    return;
  }
  if (!import.meta.env.DEV) return;
  await enCola(async () => {
    const d = await leerArchivo();
    delete d[clave];
    await guardarArchivo(d);
  });
}
