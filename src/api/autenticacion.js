import { peticion } from './cliente';
import { config } from '../config';

// Llamadas al microservicio srv-autenticacion

export function registrar(correo, password, nombre) {
  return peticion('autenticacion', '/api/auth/registro', { metodo: 'POST', cuerpo: { correo, password, nombre } });
}

export function verificar(correo, codigo) {
  return peticion('autenticacion', '/api/auth/verificar', { metodo: 'POST', cuerpo: { correo, codigo } });
}

export function reenviarCodigo(correo) {
  return peticion('autenticacion', '/api/auth/reenviar-verificacion', { metodo: 'POST', cuerpo: { correo } });
}

/** Responde { token, cuenta } */
export function iniciarSesion(correo, password) {
  return peticion('autenticacion', '/api/auth/login', { metodo: 'POST', cuerpo: { correo, password } });
}

/** Cambia el código de un solo uso de Google/Facebook por { token, cuenta } */
export function canjearCodigoOAuth(codigo) {
  return peticion('autenticacion', '/api/auth/oauth/token', { metodo: 'POST', cuerpo: { codigo } });
}

/** Datos de la cuenta con la sesión abierta */
export function obtenerPerfil() {
  return peticion('autenticacion', '/api/auth/perfil');
}

/**
 * Dirección que se abre en el navegador para entrar con 'google' o 'facebook'.
 * "retorno" le dice al backend a qué dirección de la app debe volver
 * (exp://... en Expo Go, gestionpersonal://auth en el APK).
 */
export function urlOAuth(proveedor, retorno) {
  return config.api.autenticacion + '/api/auth/' + proveedor + '?retorno=' + encodeURIComponent(retorno);
}
