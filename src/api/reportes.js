import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { config } from '../config';
import { ErrorApi } from './cliente';

// Microservicio srv-reportes: descarga el PDF al iPhone, lo abre y lo comparte.

/**
 * Descarga el PDF de GET /api/reportes/personas a la memoria temporal del iPhone.
 * Devuelve el archivo descargado.
 */
export async function descargarReporte(token) {
  const destino = new File(Paths.cache, 'reporte_personas.pdf');
  try {
    return await File.downloadFileAsync(config.api.reportes + '/api/reportes/personas', destino, {
      headers: { Authorization: 'Bearer ' + token },
      idempotent: true, // si ya existe uno anterior, lo reemplaza
    });
  } catch {
    throw new ErrorApi('No se pudo generar el reporte. Intenta de nuevo en un momento.', 0);
  }
}

/** Abre el PDF con el visor del iPhone (Quick Look). Si no puede, abre el menú de compartir. */
export async function abrirReporte(archivo) {
  try {
    await archivo.preview();
  } catch {
    await compartirReporte(archivo);
  }
}

/** Menú de compartir de iOS: guardar en Archivos, AirDrop, WhatsApp, correo... */
export async function compartirReporte(archivo) {
  await Sharing.shareAsync(archivo.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
