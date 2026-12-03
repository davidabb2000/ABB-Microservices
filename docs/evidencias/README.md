# Evidencias

Capturas del sistema **desplegado en Render** (sin secretos visibles: los tokens y códigos aparecen recortados).

| # | Archivo | Qué muestra | Estado |
|---|---|---|---|
| 1 | `01_render_srv-autenticacion.jpg` | Servicio desplegado en Render desde la rama `srv-autenticacion` (Live) | ✅ |
| 2 | `02_render_srv-gestion.jpg` | Servicio desplegado en Render desde la rama `srv-gestion` (Live) | ✅ |
| 3 | `03_render_srv-reportes.jpg` | Servicio desplegado en Render desde la rama `srv-reportes` (Live) | ✅ |
| 4 | `04_registro.jpg` | `POST /api/auth/registro` → 201, login sin verificar → 403 y reenvío del código → 200. El primer envío falló (EmailJS aún no aceptaba peticiones de servidor): el servicio lo informa con `correoEnviado: false` sin caerse y el reenvío funciona | ✅ |
| 5 | `05_correo_verificacion.png` | Correo real con el código de 6 dígitos recibido en la bandeja de entrada, enviado por EmailJS desde el backend | ✅ |
| 6 | `06_verificar_y_login.jpg` | `POST /api/auth/verificar` → 200 y `POST /api/auth/login` → 200 con token (recortado) | ✅ |
| 7 | `07_login_google.jpg` | Flujo OAuth con Google: redirección, código de un solo uso, canje por JWT, reuso rechazado (401) y perfil | ✅ |
| 8 | `08_login_facebook.png` | Igual que el anterior con Facebook | Pendiente |
| 9–10 | `09-10_crud_personas_y_telefonos.jpg` | Crear, actualizar, detalle (con teléfonos y perfiles), eliminar persona (borrado lógico) y teléfono | ✅ |
| 11–12 | `11-12_crud_redes_y_perfiles.jpg` | Crear y listar redes, crear/eliminar perfil, 409 por perfil duplicado y por borrar una red con perfiles | ✅ |
| 13 | `13_errores_controlados.jpg` | 400, 401, 404 y 409 con el formato uniforme `{ error, detalles }` en los 3 servicios | ✅ |
| 14 | `14_reporte_descargado.jpg` | `GET /api/reportes/personas` → 200 `application/pdf` con `Content-Disposition` y el PDF abierto | ✅ |

PDF generado por el sistema desplegado: [`../reporte_ejemplo.pdf`](../reporte_ejemplo.pdf).
