import { peticion } from './cliente';

// Llamadas al microservicio srv-gestion (todas llevan el token)

export const personas = {
  listar: () => peticion('gestion', '/api/usuarios'),
  // Personas con sus teléfonos y perfiles sociales en una sola respuesta
  listarCompletas: () => peticion('gestion', '/api/usuarios/completo'),
  obtener: (id) => peticion('gestion', '/api/usuarios/' + id),
  crear: (datos) => peticion('gestion', '/api/usuarios', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion('gestion', '/api/usuarios/' + id, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion('gestion', '/api/usuarios/' + id, { metodo: 'DELETE' }),
};

export const telefonos = {
  crear: (datos) => peticion('gestion', '/api/telefonos', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion('gestion', '/api/telefonos/' + id, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion('gestion', '/api/telefonos/' + id, { metodo: 'DELETE' }),
};

export const redesSociales = {
  listar: () => peticion('gestion', '/api/redes-sociales'),
  crear: (datos) => peticion('gestion', '/api/redes-sociales', { metodo: 'POST', cuerpo: datos }),
  actualizar: (id, datos) => peticion('gestion', '/api/redes-sociales/' + id, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (id) => peticion('gestion', '/api/redes-sociales/' + id, { metodo: 'DELETE' }),
};

// Un perfil social se identifica con DOS ids (llave compuesta): la red y la persona
export const perfilesSociales = {
  crear: (datos) => peticion('gestion', '/api/perfiles-sociales', { metodo: 'POST', cuerpo: datos }),
  actualizar: (redSocialId, usuarioId, datos) =>
    peticion('gestion', '/api/perfiles-sociales/' + redSocialId + '/' + usuarioId, { metodo: 'PUT', cuerpo: datos }),
  eliminar: (redSocialId, usuarioId) =>
    peticion('gestion', '/api/perfiles-sociales/' + redSocialId + '/' + usuarioId, { metodo: 'DELETE' }),
};
