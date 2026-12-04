import { ErrorCuenta } from './cuentas';

export const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export const responderError = (e: unknown) => {
  if (e instanceof ErrorCuenta) return json({ error: e.message }, e.status);
  if (e instanceof Error && e.message === 'sin-almacen') {
    return json({ error: 'Las cuentas de puntos aún no están activadas en este sitio.' }, 503);
  }
  return json({ error: 'Algo salió mal. Inténtalo de nuevo.' }, 500);
};
