/**
 * Puntos de la cuenta con sesión abierta.
 *   POST { accion: 'canjear', codigo, esperado? } → { usuario, canje: { slug, puntos } }
 *   POST { accion: 'premio' }          → { usuario } con usuario.premio
 */
import type { APIRoute } from 'astro';
import { canjear, ErrorCuenta, estadoPublico, reclamarPremio, usuarioDeSesion } from '../../lib/cuentas';
import { json, responderError } from '../../lib/respuesta';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await request.json();
  } catch {
    return json({ error: 'Datos no válidos.' }, 400);
  }
  try {
    const u = await usuarioDeSesion(cookies);
    if (!u) throw new ErrorCuenta('Tu sesión se cerró. Vuelve a entrar con tu celular y PIN.', 401);
    if (cuerpo.accion === 'canjear') {
      const canje = await canjear(u, cuerpo.codigo, cuerpo.esperado);
      return json({ usuario: estadoPublico(u), canje });
    }
    if (cuerpo.accion === 'premio') {
      await reclamarPremio(u);
      return json({ usuario: estadoPublico(u) });
    }
    throw new ErrorCuenta('Acción no válida.');
  } catch (e) {
    return responderError(e);
  }
};
