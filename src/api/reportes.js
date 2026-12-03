import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { config } from '../config';
import { peticion, ErrorApi } from './cliente';

const RUTA = '/api/reportes/personas';

function nombreArchivo() {
  const hoy = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  return `reporte_personas_${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}.pdf`;
}

/**
 * Descarga el PDF del microservicio de reportes al iPhone.
 * Devuelve el archivo local para abrirlo (Quick Look) o compartirlo.
 */
export async function descargarReporte(token) {
  const url = `${config.api.reportes}${RUTA}`;

  // Versión web (solo pruebas): se descarga como blob y se abre en una pestaña
  if (Platform.OS === 'web') {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) {
      const j = await r.json().catch(() => null);
      throw new ErrorApi(j?.error || `No se pudo generar el reporte (${r.status})`, r.status);
    }
    const enlace = URL.createObjectURL(await r.blob());
    return { web: true, uri: enlace, nombre: nombreArchivo() };
  }

  const destino = new File(Paths.cache, nombreArchivo());
  try {
    const archivo = await File.downloadFileAsync(url, destino, {
      headers: { Authorization: `Bearer ${token}` },
      idempotent: true, // si ya existe el de hoy, lo reemplaza
    });
    return { web: false, archivo, uri: archivo.uri, nombre: destino.name };
  } catch (error) {
    // La descarga solo dice "response has status 503". Para mostrar el mensaje
    // real del backend ({ error, detalles }) se repite la petición como JSON.
    const estado = Number(/status (\d{3})/.exec(String(error?.message))?.[1] || 0);
    if (estado) {
      await peticion('reportes', RUTA); // lanza ErrorApi con el mensaje del servidor
    }
    throw new ErrorApi('No se pudo descargar el reporte. Revisa tu conexión e intenta de nuevo.', estado);
  }
}

/** Abre el PDF con el visor nativo del iPhone (Quick Look). */
export async function abrirReporte(descarga) {
  if (descarga.web) {
    window.open(descarga.uri, '_blank');
    return;
  }
  try {
    await descarga.archivo.preview();
  } catch {
    await compartirReporte(descarga);
  }
}

/** Menú de compartir de iOS: guardar en Archivos, AirDrop, WhatsApp, correo... */
export async function compartirReporte(descarga) {
  if (descarga.web) {
    const a = document.createElement('a');
    a.href = descarga.uri;
    a.download = descarga.nombre;
    a.click();
    return;
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(descarga.uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: 'Reporte de personal',
    });
  }
}
