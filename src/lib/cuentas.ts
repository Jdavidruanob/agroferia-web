/**
 * Cuentas de Pal' Arranque: registro con nombre, celular y PIN de 4 dígitos; sesión por cookie;
 * canje de códigos de empaque y premio de la ruta.
 */
import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { borrar, crear, escribir, leer } from './almacen';
import { codigos, normalizarCodigo } from './codigos';
import { META_PUNTOS, productosRuta } from '../data/puntos';
import { productos } from '../data/productos';

export interface Usuario {
  nombre: string;
  celular: string;
  pin: string; // salt:hash (scrypt)
  creado: string;
  /** slug → fecha del canje */
  canjes: Record<string, string>;
  premio?: { codigo: string; fecha: string };
  fallosPin?: number;
  bloqueadoHasta?: number;
  fallosCodigo?: number[];
}

export interface EstadoPublico {
  nombre: string;
  celular: string;
  puntos: number;
  meta: number;
  canjes: string[];
  premio: { codigo: string; fecha: string } | null;
}

export class ErrorCuenta extends Error {
  constructor(
    mensaje: string,
    public status = 400,
  ) {
    super(mensaje);
  }
}

const COOKIE = 'af_sesion';
const DIAS_SESION = 30;
const claveUsuario = (cel: string) => `agroferia:usuario:${cel}`;
const claveSesion = (token: string) => `agroferia:sesion:${createHash('sha256').update(token).digest('hex')}`;

// ---------- Validación ----------
export const limpiarNombre = (t: unknown) =>
  String(t ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);

/** Celular colombiano de 10 dígitos que empieza por 3 (acepta +57, espacios y guiones). */
export const limpiarCelular = (t: unknown) => {
  let d = String(t ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('57')) d = d.slice(2);
  return /^3\d{9}$/.test(d) ? d : null;
};

const pinValido = (p: unknown) => /^\d{4}$/.test(String(p ?? ''));

const hashPin = (pin: string) => {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pin, salt, 32).toString('hex')}`;
};
const pinCorrecto = (pin: string, guardado: string) => {
  const [salt, hash] = guardado.split(':');
  const a = Buffer.from(hash, 'hex');
  const b = scryptSync(pin, salt, 32);
  return a.length === b.length && timingSafeEqual(a, b);
};

export const estadoPublico = (u: Usuario): EstadoPublico => {
  const canjes = productosRuta.filter((p) => u.canjes[p.slug]).map((p) => p.slug);
  return {
    nombre: u.nombre,
    celular: `${u.celular.slice(0, 3)} ••• ${u.celular.slice(-4)}`,
    puntos: productosRuta.filter((p) => u.canjes[p.slug]).reduce((s, p) => s + p.puntos, 0),
    meta: META_PUNTOS,
    canjes,
    premio: u.premio ?? null,
  };
};

// ---------- Sesión ----------
async function abrirSesion(cookies: AstroCookies, celular: string) {
  const token = randomBytes(32).toString('base64url');
  await escribir(claveSesion(token), celular, DIAS_SESION * 86400);
  cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: import.meta.env.PROD,
    path: '/',
    maxAge: DIAS_SESION * 86400,
  });
}

export async function usuarioDeSesion(cookies: AstroCookies): Promise<Usuario | null> {
  const token = cookies.get(COOKIE)?.value;
  if (!token) return null;
  const celular = await leer<string>(claveSesion(token));
  if (!celular) return null;
  return leer<Usuario>(claveUsuario(celular));
}

export async function cerrarSesion(cookies: AstroCookies) {
  const token = cookies.get(COOKIE)?.value;
  if (token) await borrar(claveSesion(token));
  cookies.delete(COOKIE, { path: '/' });
}

// ---------- Registro y entrada ----------
export async function registrar(cookies: AstroCookies, datos: Record<string, unknown>) {
  const nombre = limpiarNombre(datos.nombre);
  const celular = limpiarCelular(datos.celular);
  if (nombre.length < 2) throw new ErrorCuenta('Escribe tu nombre (mínimo 2 letras).');
  if (!celular) throw new ErrorCuenta('Escribe un celular de 10 dígitos que empiece por 3.');
  if (!pinValido(datos.pin)) throw new ErrorCuenta('El PIN debe tener 4 números.');
  const u: Usuario = { nombre, celular, pin: hashPin(String(datos.pin)), creado: new Date().toISOString(), canjes: {} };
  if (!(await crear(claveUsuario(celular), u))) {
    throw new ErrorCuenta('Ya hay una cuenta con ese celular. Entra con tu PIN.', 409);
  }
  await abrirSesion(cookies, celular);
  return u;
}

const MAX_FALLOS_PIN = 5;
const BLOQUEO_MIN = 15;

export async function entrar(cookies: AstroCookies, datos: Record<string, unknown>) {
  const celular = limpiarCelular(datos.celular);
  if (!celular || !pinValido(datos.pin)) throw new ErrorCuenta('Revisa el celular y el PIN de 4 números.');
  const u = await leer<Usuario>(claveUsuario(celular));
  if (!u) throw new ErrorCuenta('Celular o PIN incorrectos.', 401);
  if (u.bloqueadoHasta && u.bloqueadoHasta > Date.now()) {
    const min = Math.ceil((u.bloqueadoHasta - Date.now()) / 60000);
    throw new ErrorCuenta(`Demasiados intentos. Vuelve a intentarlo en ${min} min.`, 429);
  }
  if (!pinCorrecto(String(datos.pin), u.pin)) {
    u.fallosPin = (u.fallosPin ?? 0) + 1;
    if (u.fallosPin >= MAX_FALLOS_PIN) {
      u.fallosPin = 0;
      u.bloqueadoHasta = Date.now() + BLOQUEO_MIN * 60000;
    }
    await escribir(claveUsuario(celular), u);
    throw new ErrorCuenta('Celular o PIN incorrectos.', 401);
  }
  if (u.fallosPin || u.bloqueadoHasta) {
    delete u.fallosPin;
    delete u.bloqueadoHasta;
    await escribir(claveUsuario(celular), u);
  }
  await abrirSesion(cookies, celular);
  return u;
}

// ---------- Canje de códigos ----------
const MAX_FALLOS_CODIGO = 8;
const VENTANA_CODIGO = 10 * 60000;

const nombreDe = (slug: string) => productos.find((p) => p.slug === slug)?.nombre ?? slug;

/**
 * Canjea un código. Si llega `esperado` (el producto de la bandera donde está la vaca),
 * el código tiene que ser de ese producto.
 */
export async function canjear(u: Usuario, codigoCrudo: unknown, esperado?: unknown) {
  const ahora = Date.now();
  const fallos = (u.fallosCodigo ?? []).filter((t) => ahora - t < VENTANA_CODIGO);
  if (fallos.length >= MAX_FALLOS_CODIGO) {
    throw new ErrorCuenta('Demasiados códigos incorrectos. Espera unos minutos y revisa el empaque.', 429);
  }
  const codigo = normalizarCodigo(codigoCrudo);
  if (codigo.length < 4) throw new ErrorCuenta('Escribe el código que viene en el empaque.');
  const slug = codigos[codigo];
  if (!slug) {
    u.fallosCodigo = [...fallos, ahora];
    await escribir(claveUsuario(u.celular), u);
    throw new ErrorCuenta('Ese código no existe. Revísalo en el empaque.', 404);
  }
  if (typeof esperado === 'string' && productosRuta.some((p) => p.slug === esperado) && slug !== esperado) {
    throw new ErrorCuenta(`Ese código es de ${nombreDe(slug)}. En esta bandera va el de ${nombreDe(esperado)}.`, 409);
  }
  if (u.canjes[slug]) throw new ErrorCuenta('Ya canjeaste el código de este producto.', 409);
  u.canjes[slug] = new Date().toISOString();
  u.fallosCodigo = fallos;
  await escribir(claveUsuario(u.celular), u);
  return productosRuta.find((p) => p.slug === slug)!;
}

// ---------- Premio ----------
export async function reclamarPremio(u: Usuario) {
  if (u.premio) return u.premio;
  const e = estadoPublico(u);
  if (e.puntos < e.meta) throw new ErrorCuenta(`Te faltan ${e.meta - e.puntos} puntos para el premio.`, 403);
  // Código para mostrar en el punto de acopio: sin letras que se confundan (0/O, 1/I)
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const codigo = `PA-${Array.from({ length: 6 }, () => abc[randomInt(abc.length)]).join('')}`;
  u.premio = { codigo, fecha: new Date().toISOString() };
  await escribir(claveUsuario(u.celular), u);
  return u.premio;
}
