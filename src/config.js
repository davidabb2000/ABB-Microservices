import Constants from 'expo-constants';

// Direcciones de los 3 microservicios. Se configuran en app.json -> expo.extra.api
const api = Constants.expoConfig?.extra?.api ?? {};

export const config = {
  api: {
    autenticacion: api.autenticacion ?? 'https://abb-srv-autenticacion.onrender.com',
    gestion: api.gestion ?? 'https://abb-srv-gestion.onrender.com',
    reportes: api.reportes ?? 'https://abb-srv-reportes.onrender.com',
  },
  // Render (plan gratis) tarda ~1 minuto en despertar un servicio dormido
  tiempoMaximoMs: 75000,
};
