'use strict';

const entorno = require('../config/entorno');
const logger = require('../utils/logger');
const FabricaEstrategias = require('../estrategias/FabricaEstrategias');
const EstadoOAuthRepositorio = require('../models/repositorios/EstadoOAuthRepositorio');
const sesionServicio = require('./SesionServicio');
const { generarTokenAleatorio, hashSeguro } = require('../utils/seguridad');
const { ErrorOAuth, ErrorAplicacion } = require('../utils/errores');

function texto(valor) {
  return typeof valor === 'string' ? valor : undefined;
}

/**
 * Orquesta el flujo Authorization Code de Google y Facebook:
 *  1. iniciar(): genera "state" aleatorio, lo guarda (hash) y redirige al proveedor.
 *  2. procesarCallback(): valida "state", maneja cancelación, obtiene el perfil,
 *     crea o vincula la cuenta y redirige a APP_REDIRECT_URL con un código
 *     de un solo uso (el JWT NUNCA va en la URL).
 */
class OAuthServicio {
  constructor({ estadoRepositorio = new EstadoOAuthRepositorio(), sesion = sesionServicio } = {}) {
    this.estados = estadoRepositorio;
    this.sesion = sesion;
  }

  /**
   * La app puede pedir volver a otra dirección (?retorno=...), pero solo se acepta si es
   * APP_REDIRECT_URL o está en APP_REDIRECT_URLS_PERMITIDAS. Si no, se usa APP_REDIRECT_URL.
   * Así el mismo backend sirve a Expo Go (exp://...) y a la app instalada (gestionpersonal://auth).
   */
  direccionRetorno(retorno) {
    const permitidas = [entorno.oauth.appRedirectUrl, ...entorno.oauth.appRedirectUrlsPermitidas];
    return typeof retorno === 'string' && permitidas.includes(retorno) ? retorno : entorno.oauth.appRedirectUrl;
  }

  /** El state es "<aleatorio>.<retorno en base64url>": de ahí se recupera la dirección de retorno. */
  retornoDesdeState(state) {
    const partes = typeof state === 'string' ? state.split('.') : [];
    if (partes.length !== 2) return entorno.oauth.appRedirectUrl;
    return this.direccionRetorno(Buffer.from(partes[1], 'base64url').toString('utf8'));
  }

  async iniciar(proveedor, retorno) {
    const estrategia = FabricaEstrategias.crear(proveedor);
    estrategia.asegurarConfigurada();
    // El retorno viaja dentro del state. Como se guarda el hash del state completo,
    // nadie puede cambiarlo por el camino; igual se vuelve a validar en el callback.
    const destino = this.direccionRetorno(retorno);
    const state = `${generarTokenAleatorio(32)}.${Buffer.from(destino).toString('base64url')}`;
    const expiraEn = new Date(Date.now() + entorno.oauth.minutosEstado * 60 * 1000);
    await this.estados.guardar({ stateHash: hashSeguro(state), proveedor, expiraEn });
    return estrategia.urlAutorizacion(state);
  }

  /** Siempre devuelve la URL a la que se redirige (con codigo o con error). */
  async procesarCallback(proveedor, consulta) {
    const code = texto(consulta.code);
    const state = texto(consulta.state);
    const errorProveedor = texto(consulta.error);
    const destino = this.retornoDesdeState(state);

    try {
      const estrategia = FabricaEstrategias.crear(proveedor);

      // El state se consume siempre (un solo uso), incluso si el usuario canceló
      const stateValido = state ? await this.estados.consumir({ stateHash: hashSeguro(state), proveedor }) : false;

      if (errorProveedor) {
        const cancelado = errorProveedor === 'access_denied' || texto(consulta.error_reason) === 'user_denied';
        throw new ErrorOAuth(
          cancelado ? 'cancelado' : 'error_proveedor',
          cancelado
            ? `Cancelaste el inicio de sesión con ${estrategia.nombreProveedor}`
            : `${estrategia.nombreProveedor} no completó el inicio de sesión`
        );
      }
      if (!stateValido) {
        throw new ErrorOAuth(
          'estado_invalido',
          'La solicitud de inicio de sesión no es válida o expiró. Intenta de nuevo'
        );
      }
      if (!code) {
        throw new ErrorOAuth('sin_codigo', `${estrategia.nombreProveedor} no devolvió un código de autorización`);
      }

      const cuenta = await estrategia.autenticar({ code });
      const codigo = await this.sesion.crearCodigoIntercambio(cuenta.id);
      logger.info(`Ingreso con ${proveedor} exitoso para la cuenta id=${cuenta.id}`);
      return this.construirRedireccion(destino, { codigo });
    } catch (error) {
      const codigoError = error instanceof ErrorOAuth ? error.codigoError : 'error_interno';
      const mensaje =
        error instanceof ErrorAplicacion ? error.message : 'Ocurrió un error inesperado al iniciar sesión';
      if (!(error instanceof ErrorAplicacion)) logger.error(`Error en el callback de ${proveedor}`, error);
      else logger.warn(`Callback de ${proveedor} terminó con error: ${codigoError}`);
      return this.construirRedireccion(destino, { error: codigoError, mensaje });
    }
  }

  construirRedireccion(destino, parametros) {
    const url = new URL(destino);
    for (const [clave, valor] of Object.entries(parametros)) url.searchParams.set(clave, valor);
    return url.toString();
  }
}

module.exports = new OAuthServicio();
module.exports.OAuthServicio = OAuthServicio;
