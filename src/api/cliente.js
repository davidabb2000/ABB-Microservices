import { config } from '../config';

/**
 * Error que viene del backend. El backend responde los errores así:
 *   { "error": "mensaje", "detalles": [{ "campo": "correo", "mensaje": "..." }] }
 * - estado: código HTTP (400, 401, 404, 409...). 0 si no hubo conexión.
 * - porCampo: { correo: 'mensaje' } para mostrar el error debajo de cada campo.
 */
export class ErrorApi extends Error {
  constructor(mensaje, estado, detalles = []) {
    super(mensaje);
    this.estado = estado;
    this.porCampo = {};
    for (const detalle of detalles) {
      this.porCampo[detalle.campo] = detalle.mensaje;
    }
    this.tieneDetalles = detalles.length > 0;
  }
}

// Token de la sesión actual. Lo pone el contexto de sesión (src/contexto/Sesion.js).
let tokenActual = null;
// Función que se llama si el backend dice 401 (token vencido o inválido).
let alExpirarSesion = null;

export function establecerToken(token) {
  tokenActual = token;
}

export function alSesionExpirada(funcion) {
  alExpirarSesion = funcion;
}

/**
 * Hace una petición a uno de los 3 microservicios y devuelve el JSON de la respuesta.
 *   servicio: 'autenticacion' | 'gestion' | 'reportes'
 *   ruta: por ejemplo '/api/usuarios'
 *   metodo: 'GET', 'POST', 'PUT' o 'DELETE'
 *   cuerpo: objeto que se envía como JSON (opcional)
 * Si algo sale mal lanza un ErrorApi con el mensaje del backend.
 */
export async function peticion(servicio, ruta, { metodo = 'GET', cuerpo } = {}) {
  const encabezados = { 'Content-Type': 'application/json' };
  if (tokenActual) encabezados.Authorization = 'Bearer ' + tokenActual;

  // Si el servidor no responde en 75 segundos, se cancela la petición
  // (Render gratis tarda cerca de un minuto en "despertar")
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), config.tiempoMaximoMs);

  let respuesta;
  try {
    respuesta = await fetch(config.api[servicio] + ruta, {
      method: metodo,
      headers: encabezados,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: controlador.signal,
    });
  } catch {
    throw new ErrorApi('No hay conexión con el servidor. Intenta de nuevo.', 0);
  } finally {
    clearTimeout(temporizador);
  }

  // Algunas respuestas no traen JSON (por ejemplo DELETE con 204)
  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    // 401 con sesión abierta = el token venció: se cierra la sesión
    if (respuesta.status === 401 && tokenActual && alExpirarSesion) alExpirarSesion();
    throw new ErrorApi(datos?.error || 'Error del servidor (' + respuesta.status + ')', respuesta.status, datos?.detalles);
  }
  return datos;
}

/** Revisa si un microservicio responde (GET /) y cuánto tarda. La usa la pantalla Perfil. */
export async function estadoServicio(servicio) {
  const inicio = Date.now();
  try {
    const respuesta = await fetch(config.api[servicio] + '/');
    return { activo: respuesta.ok, ms: Date.now() - inicio };
  } catch {
    return { activo: false, ms: 0 };
  }
}
