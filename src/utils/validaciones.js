// Mismas reglas que valida el backend: así el usuario ve el error antes de enviar.
// (El backend vuelve a validar todo: nunca se confía solo en el cliente.)

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export const reglasPassword = [
  { id: 'largo', texto: 'Mínimo 8 caracteres', cumple: (p) => p.length >= 8 },
  { id: 'mayuscula', texto: 'Una mayúscula', cumple: (p) => /[A-Z]/.test(p) },
  { id: 'minuscula', texto: 'Una minúscula', cumple: (p) => /[a-z]/.test(p) },
  { id: 'numero', texto: 'Un número', cumple: (p) => /\d/.test(p) },
];

export function validarCorreo(valor) {
  if (!valor?.trim()) return 'Escribe tu correo';
  if (!REGEX_CORREO.test(valor.trim())) return 'El correo no tiene un formato válido';
  return null;
}

export function validarPassword(valor) {
  if (!valor) return 'Escribe una contraseña';
  const falla = reglasPassword.find((r) => !r.cumple(valor));
  return falla ? `Falta: ${falla.texto.toLowerCase()}` : null;
}

export function validarTexto(valor, nombre, max) {
  if (!valor?.trim()) return `${nombre} es obligatorio`;
  if (valor.trim().length > max) return `Máximo ${max} caracteres`;
  return null;
}

export function validarFecha(valor) {
  if (!valor) return 'La fecha es obligatoria';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!m) return 'Usa el formato AAAA-MM-DD';
  const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(Date.UTC(a, mes - 1, d));
  if (fecha.getUTCFullYear() !== a || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== d) {
    return 'Esa fecha no existe';
  }
  if (a < 1900) return 'Debe ser posterior a 1900';
  if (fecha > new Date()) return 'No puede estar en el futuro';
  return null;
}

export function validarTelefono(valor) {
  if (!valor?.trim()) return 'Escribe el número';
  if (!/^\+?\d{7,15}$/.test(valor.trim())) return 'Entre 7 y 15 dígitos (puede iniciar con +)';
  return null;
}

export function validarUrl(valor) {
  if (!valor?.trim()) return 'La dirección es obligatoria';
  if (!/^https?:\/\/\S+\.\S+/i.test(valor.trim())) return 'Debe empezar con http:// o https://';
  return null;
}

/** Junta errores del cliente; devuelve null si no hay ninguno */
export function sinErrores(errores) {
  return Object.values(errores).every((e) => !e);
}
