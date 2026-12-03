import { normalizar } from './formatos';

/** Ícono de Ionicons según el nombre de la red social */
export function iconoRed(nombre = '') {
  const n = normalizar(nombre);
  if (n.includes('facebook')) return 'logo-facebook';
  if (n.includes('instagram')) return 'logo-instagram';
  if (n.includes('linkedin')) return 'logo-linkedin';
  if (n.includes('github')) return 'logo-github';
  if (n === 'x' || n.includes('twitter')) return 'logo-x';
  if (n.includes('tiktok')) return 'logo-tiktok';
  if (n.includes('youtube')) return 'logo-youtube';
  if (n.includes('whatsapp')) return 'logo-whatsapp';
  return 'globe-outline';
}

/** Ícono según el tipo de teléfono */
export const iconoTelefono = {
  Celular: 'phone-portrait-outline',
  Fijo: 'call-outline',
  Trabajo: 'briefcase-outline',
  Otro: 'ellipsis-horizontal',
};

export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];
