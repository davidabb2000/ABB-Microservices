// Mismas reglas que valida el backend. Así el usuario ve el error antes de enviar.
// (El backend vuelve a validar todo: nunca se confía solo en el celular.)
// Cada función devuelve el mensaje de error, o null si el valor está bien.

// Reglas de la contraseña (la pantalla de registro las muestra como lista)
export const reglasPassword = [
  { texto: 'Mínimo 8 caracteres', cumple: (p) => p.length >= 8 },
  { texto: 'Una mayúscula', cumple: (p) => /[A-Z]/.test(p) },
  { texto: 'Una minúscula', cumple: (p) => /[a-z]/.test(p) },
  { texto: 'Un número', cumple: (p) => /[0-9]/.test(p) },
];

export function validarCorreo(correo) {
  if (!correo.trim()) return 'Escribe tu correo';
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(correo.trim())) return 'El correo no tiene un formato válido';
  return null;
}

export function validarPassword(password) {
  if (!password) return 'Escribe una contraseña';
  for (const regla of reglasPassword) {
    if (!regla.cumple(password)) return 'Falta: ' + regla.texto.toLowerCase();
  }
  return null;
}

/** Texto obligatorio con un largo máximo. Ej: validarTexto(nombre, 'El nombre', 60) */
export function validarTexto(valor, nombreCampo, maximo) {
  if (!valor.trim()) return nombreCampo + ' es obligatorio';
  if (valor.trim().length > maximo) return 'Máximo ' + maximo + ' caracteres';
  return null;
}

/** Fecha 'AAAA-MM-DD' que exista, después de 1900 y que no esté en el futuro */
export function validarFecha(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return 'Usa el formato AAAA-MM-DD';
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const objeto = new Date(anio, mes - 1, dia);
  // Si la fecha no existe (ej. 2001-02-31), JavaScript la "corre" a otro día
  if (objeto.getFullYear() !== anio || objeto.getMonth() !== mes - 1 || objeto.getDate() !== dia) {
    return 'Esa fecha no existe';
  }
  if (anio < 1900) return 'Debe ser posterior a 1900';
  if (objeto > new Date()) return 'No puede estar en el futuro';
  return null;
}

/** De 7 a 15 dígitos, puede empezar con + */
export function validarTelefono(numero) {
  if (!/^\+?\d{7,15}$/.test(numero.trim())) return 'Entre 7 y 15 dígitos (puede iniciar con +)';
  return null;
}

/** Dirección web que empiece con http:// o https:// */
export function validarUrl(url) {
  if (!/^https?:\/\/\S+\.\S+/i.test(url.trim())) return 'Debe empezar con http:// o https://';
  return null;
}
