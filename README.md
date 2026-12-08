# Gestión de Personal — App móvil (Expo)

App en React Native (Expo SDK 58, JavaScript) que consume los 3 microservicios desplegados en Render.
Estilo inspirado en "homai": fuente Sora, colores #282828 / #FFFFFF / #F7F7F7 / #CBD77D / #E6CA9A.

## Ejecutar en el iPhone

```bash
cd frontend
npm install
npx expo start          # escanea el QR con la cámara del iPhone (Expo Go)
npx expo start --tunnel # si el PC y el iPhone no están en la misma red
```

## Google / Facebook (deep link)

Al volver de Google o Facebook el backend redirige a `APP_REDIRECT_URL` (srv-autenticacion en Render).
En Expo Go esa dirección es `exp://IP-DE-TU-PC:8081/--/auth`. La app la muestra en **Perfil** y en
la ayuda del login: cópiala en Render antes de probar.

## Estructura

- `src/app/` pantallas (Expo Router): `(auth)` bienvenida, login, registro, verificar · `(app)` personas, redes, reporte, perfil
- `src/componentes/` componentes reutilizables (botones, campos, tarjetas, hojas)

La explicación completa del código, archivo por archivo y en orden, está en [EXPLICACION.txt](EXPLICACION.txt).
- `src/api/` llamadas a los microservicios · `src/contexto/` sesión (token en SecureStore) y avisos
- `src/tema/` colores, fuentes, radios y espacios
