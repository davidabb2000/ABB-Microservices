# Evidencias

Capturas de pantalla del sistema **desplegado** (sin secretos visibles: tapa llaves, contraseñas y tokens completos).

| # | Archivo sugerido | Qué debe mostrar |
|---|---|---|
| 1 | `01_render_srv-autenticacion.png` | Servicio desplegado en Render con su rama `srv-autenticacion` |
| 2 | `02_render_srv-gestion.png` | Servicio desplegado en Render con su rama `srv-gestion` |
| 3 | `03_render_srv-reportes.png` | Servicio desplegado en Render con su rama `srv-reportes` |
| 4 | `04_registro.png` | `POST /api/auth/registro` → 201 |
| 5 | `05_correo_verificacion.png` | Correo con el código recibido en la bandeja de entrada |
| 6 | `06_verificar_y_login.png` | `POST /api/auth/verificar` → 200 y `POST /api/auth/login` → 200 con token |
| 7 | `07_login_google.png` | Redirección a `/api/auth/oauth/resultado` con código y canje en `/oauth/token` |
| 8 | `08_login_facebook.png` | Igual que el anterior con Facebook |
| 9 | `09_crud_usuarios.png` | Una operación sobre personas |
| 10 | `10_crud_telefonos.png` | Una operación sobre teléfonos |
| 11 | `11_crud_redes.png` | Una operación sobre redes sociales |
| 12 | `12_crud_perfiles.png` | Una operación sobre perfiles sociales |
| 13 | `13_errores_controlados.png` | Ejemplos de 400, 401, 403, 409 con el formato `{ error, detalles }` |
| 14 | `14_reporte_descargado.png` | Descarga del PDF desde `GET /api/reportes/personas` |

Además, guarda el PDF descargado del sistema desplegado como `docs/reporte_ejemplo.pdf`.
