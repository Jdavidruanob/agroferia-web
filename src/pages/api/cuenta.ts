/**
 * Cuenta de Pal' Arranque.
 *   GET                         → { listo, usuario | null }
 *   POST { accion: 'registro', nombre, celular, pin }
 *   POST { accion: 'entrar', celular, pin }
 *   POST { accion: 'salir' }
 */
import type { APIRoute } from 'astro';
import { almacenListo } from '../../lib/almacen';
import { cerrarSesion, entrar, ErrorCuenta, estadoPublico, registrar, usuarioDeSesion } from '../../lib/cuentas';
import { json, responderError } from '../../lib/respuesta';

export const prerender = false;

export const GET: APIRoute = async ({ cookies }) => {
  try {
    const u = await usuarioDeSesion(cookies);
    return json({ listo: almacenListo(), usuario: u ? estadoPublico(u) : null });
  } catch {
    return json({ listo: false, usuario: null });
  }
};

export const POST: APIRoute = async ({ request, cookies }) => {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await request.json();
  } catch {
    return json({ error: 'Datos no válidos.' }, 400);
  }
  try {
    switch (cuerpo.accion) {
      case 'registro':
        return json({ usuario: estadoPublico(await registrar(cookies, cuerpo)) }, 201);
      case 'entrar':
        return json({ usuario: estadoPublico(await entrar(cookies, cuerpo)) });
      case 'salir':
        await cerrarSesion(cookies);
        return json({ usuario: null });
      default:
        throw new ErrorCuenta('Acción no válida.');
    }
  } catch (e) {
    return responderError(e);
  }
};
