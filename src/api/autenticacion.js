import { peticion } from './cliente';
import { config } from '../config';

// Endpoints del microservicio srv-autenticacion

export const registrar = ({ correo, password, nombre }) =>
  peticion('autenticacion', '/api/auth/registro', {
    metodo: 'POST',
    cuerpo: { correo, password, nombre },
    conToken: false,
  });

export const verificar = ({ correo, codigo }) =>
  peticion('autenticacion', '/api/auth/verificar', {
    metodo: 'POST',
    cuerpo: { correo, codigo },
    conToken: false,
  });

export const reenviarCodigo = (correo) =>
  peticion('autenticacion', '/api/auth/reenviar-verificacion', {
    metodo: 'POST',
    cuerpo: { correo },
    conToken: false,
  });

export const iniciarSesion = ({ correo, password }) =>
  peticion('autenticacion', '/api/auth/login', {
    metodo: 'POST',
    cuerpo: { correo, password },
    conToken: false,
  });

/** Cambia el código de un solo uso del flujo OAuth por el JWT */
export const canjearCodigoOAuth = (codigo) =>
  peticion('autenticacion', '/api/auth/oauth/token', {
    metodo: 'POST',
    cuerpo: { codigo },
    conToken: false,
  });

export const obtenerPerfil = () => peticion('autenticacion', '/api/auth/perfil');

/** Dirección que abre el navegador para iniciar sesión con Google o Facebook */
export const urlOAuth = (proveedor) => `${config.api.autenticacion}/api/auth/${proveedor}`;
