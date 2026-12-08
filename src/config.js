import Constants from 'expo-constants';

// Direcciones de los 3 microservicios. Se leen de app.json -> expo.extra.api
const api = Constants.expoConfig.extra.api;

export const config = {
  api: {
    autenticacion: api.autenticacion,
    gestion: api.gestion,
    reportes: api.reportes,
  },
  // Render (plan gratis) tarda cerca de 1 minuto en despertar un servicio dormido
  tiempoMaximoMs: 75000,
};
