import { sinTildes } from './formatos';

// Nombres de íconos de Ionicons: https://icons.expo.fyi

/** Ícono según el nombre de la red social */
export function iconoRed(nombre = '') {
  const n = sinTildes(nombre);
  if (n.includes('facebook')) return 'logo-facebook';
  if (n.includes('instagram')) return 'logo-instagram';
  if (n.includes('linkedin')) return 'logo-linkedin';
  if (n.includes('github')) return 'logo-github';
  if (n.includes('tiktok')) return 'logo-tiktok';
  if (n.includes('youtube')) return 'logo-youtube';
  if (n.includes('whatsapp')) return 'logo-whatsapp';
  if (n === 'x' || n.includes('twitter')) return 'logo-x';
  return 'globe-outline';
}

/** Tipos de teléfono que acepta el backend */
export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

/** Ícono de cada tipo de teléfono */
export const iconoTelefono = {
  Celular: 'phone-portrait-outline',
  Fijo: 'call-outline',
  Trabajo: 'briefcase-outline',
  Otro: 'ellipsis-horizontal',
};
