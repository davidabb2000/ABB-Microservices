import { config } from '../config';

/**
 * Error de la API con el formato uniforme del backend:
 *   { "error": "mensaje", "detalles": [{ "campo", "mensaje" }] }
 */
export class ErrorApi extends Error {
  constructor(mensaje, estado = 0, detalles = []) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.detalles = Array.isArray(detalles) ? detalles : [];
  }

  /** { correo: 'no tiene un formato válido', ... } para pintar el error en cada campo */
  get porCampo() {
    return Object.fromEntries(this.detalles.map((d) => [d.campo, d.mensaje]));
  }
}

let tokenActual = null;
let alExpirarSesion = null;

/** El contexto de sesión registra aquí el token para enviarlo en cada petición. */
export function establecerToken(token) {
  tokenActual = token;
}

/** Función que se ejecuta cuando el backend responde 401 con un token vencido. */
export function alSesionExpirada(funcion) {
  alExpirarSesion = funcion;
}

/**
 * Hace una petición a uno de los 3 microservicios.
 * @param {'autenticacion'|'gestion'|'reportes'} servicio
 * @param {string} ruta ej. '/api/usuarios'
 */
export async function peticion(servicio, ruta, { metodo = 'GET', cuerpo, conToken = true } = {}) {
  const url = `${config.api[servicio]}${ruta}`;
  const encabezados = { Accept: 'application/json' };
  if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json';
  const tokenUsado = conToken ? tokenActual : null;
  if (tokenUsado) encabezados.Authorization = `Bearer ${tokenUsado}`;

  // Tiempo límite: Render gratis puede tardar ~1 minuto en despertar
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), config.tiempoMaximoMs);

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers: encabezados,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      signal: controlador.signal,
    });
  } catch (error) {
    throw new ErrorApi(
      error?.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder. Intenta de nuevo.'
        : 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.',
      0
    );
  } finally {
    clearTimeout(temporizador);
  }

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    // Solo se cierra la sesión si el 401 corresponde al token vigente
    if (respuesta.status === 401 && tokenUsado && tokenUsado === tokenActual && alExpirarSesion) alExpirarSesion();
    throw new ErrorApi(
      datos?.error || `Error inesperado del servidor (${respuesta.status})`,
      respuesta.status,
      datos?.detalles
    );
  }
  return datos;
}

/** Despierta un servicio (GET /) y dice si respondió. Lo usa la pantalla de perfil. */
export async function estadoServicio(servicio) {
  const inicio = Date.now();
  try {
    const r = await fetch(`${config.api[servicio]}/`);
    return { activo: r.ok, ms: Date.now() - inicio };
  } catch {
    return { activo: false, ms: Date.now() - inicio };
  }
}
