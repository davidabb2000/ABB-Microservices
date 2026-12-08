const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** '1990-04-12' -> '12 abr 1990' */
export function fechaLegible(fecha) {
  if (!fecha) return '—';
  const [anio, mes, dia] = fecha.split('-');
  return `${Number(dia)} ${MESES[Number(mes) - 1]} ${anio}`;
}

/** Edad cumplida a hoy a partir de 'AAAA-MM-DD' */
export function calcularEdad(fecha) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getFullYear() - anio;
  // Si este año todavía no ha cumplido, se resta uno
  const mesHoy = hoy.getMonth() + 1;
  if (mesHoy < mes || (mesHoy === mes && hoy.getDate() < dia)) edad = edad - 1;
  return edad;
}

/** Mientras se escribe la fecha: '19900412' -> '1990-04-12' */
export function mascaraFecha(texto) {
  const numeros = texto.replace(/\D/g, '').slice(0, 8); // solo dígitos, máximo 8
  if (numeros.length <= 4) return numeros;
  if (numeros.length <= 6) return numeros.slice(0, 4) + '-' + numeros.slice(4);
  return numeros.slice(0, 4) + '-' + numeros.slice(4, 6) + '-' + numeros.slice(6);
}

/** 'María José Peñaloza' -> 'MP' */
export function iniciales(nombre = '') {
  const palabras = nombre.trim().split(' ').filter((p) => p !== '');
  if (palabras.length === 0) return '?';
  const primera = palabras[0][0];
  const ultima = palabras.length > 1 ? palabras[palabras.length - 1][0] : '';
  return (primera + ultima).toUpperCase();
}

/** Buenos días / Buenas tardes / Buenas noches según la hora */
export function saludo() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/** Quita las tildes y pasa a minúsculas, para buscar 'Peñaloza' escribiendo 'penaloza' */
export function sinTildes(texto = '') {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
