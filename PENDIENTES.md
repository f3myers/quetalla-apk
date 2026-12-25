# Imágenes y pendientes

Última revisión: 25 de diciembre de 2026.

Este documento explica cómo guardar las imágenes sin llenar el servidor y
enumera lo que falta para publicar la app.

## 1. Cómo funciona hoy

- Las imágenes se guardan en el disco del servidor, dentro de
  `backend/data/uploads/`.
- Se sirven con la ruta `GET /uploads/<carpeta>/<archivo>`.
- El límite es de **2 MB por archivo**.
- La app reduce el ancho, convierte a WebP y baja la calidad hasta llegar al
  peso objetivo de cada uso (ver tabla de la sección 4).
- El servidor lee el contenido real, rechaza GIF animados y fotos de más de
  8000 px por lado, vuelve a convertir a WebP, limita el ancho y genera una
  miniatura de 400 px.
- **Compresión en el servidor:** cada imagen sale en WebP con peso objetivo
  (avatar 60 KB, portada 250 KB, producto y evento 150 KB, miniatura 40 KB).
  Si al 80 % de calidad pasa del objetivo, baja la calidad de 8 en 8 puntos
  hasta el 50 %. Así baja el peso sin dañar la imagen a la vista.
- La app envía a `POST /api/perfil/avatar`, `/api/empresario/negocios/imagen`,
  `/api/empresario/productos/imagen` y `/api/empresario/eventos/imagen`. La
  respuesta incluye `url` y `miniatura`.
- Las funciones de subida de la app devuelven `url` y `miniatura`. Las tarjetas
  de negocio, producto y evento cargan la miniatura de 400 px.
- Si una imagen antigua no tiene miniatura, la ruta `-min.webp` sirve la imagen
  principal como respaldo.
- Solo se guarda una imagen por negocio (portada), producto, evento y perfil.
- Al cambiar una imagen, se borra la anterior (principal y miniatura) si
  ninguna fila de la base la sigue usando.
- **Sin cuota por cuenta:** cada cuenta puede guardar todas las imágenes que
  necesite. El peso se controla con la compresión y con la limpieza de
  archivos sin dueño.
- **Limpieza de huérfanos:** un archivo que ninguna fila de la base usa y que
  tiene más de 24 horas se borra con `node scripts/limpiar-huerfanos.mjs`
  (desde `backend`). Conviene programarlo cada semana. Esta limpieza vive solo
  en ese script.
- Al eliminar una cuenta se borran también sus archivos del disco. Al eliminar
  un negocio (borrado lógico) las imágenes se conservan.
- Todo el acceso a archivos pasa por `backend/src/server/almacenamiento.ts`
  (`guardar`, `leer`, `borrar`, `urlPublica`). Hoy usa disco local.
- No hay vigilancia del espacio total del disco ni copia de seguridad de
  los archivos.

## 2. Riesgos actuales

1. **El disco se llena.** Las fotos se guardan pequeñas (unos 100–300 KB por
   imagen), pero sin cuota por cuenta ni vigilancia del disco, muchas cuentas
   o subidas repetidas pueden llenarlo igual.
2. **Los archivos se pierden.** Muchos servicios (Vercel, Render, contenedores)
   borran el disco al reiniciar o desplegar. `data/uploads` no es almacenamiento
   permanente.
3. **El servidor sirve las imágenes.** Cada visita hace que el servidor lea el
   archivo completo. Eso gasta memoria y ancho de banda.
4. **La limpieza depende de que alguien la programe.** El script de huérfanos
   existe, pero no se ejecuta solo: si no se programa cada semana, los archivos
   de negocios eliminados o de subidas fallidas quedan en el disco.
5. **No hay copia de seguridad.** Si se pierde el disco, se pierden las fotos.
6. **No hay límite de uso por cuenta.** Una cuenta puede subir muchas
   imágenes y no hay límite de subidas por tiempo. El peso por imagen es bajo,
   pero conviene vigilar el espacio total del disco.

## 3. Regla principal

**No guardar la foto original. Guardar una versión optimizada y una miniatura.**

Flujo recomendado:

```text
App elige foto
  -> recorta y reduce en el teléfono
  -> sube un archivo pequeño
  -> el servidor valida y vuelve a convertir
  -> guarda en almacenamiento externo
  -> guarda solo la clave en la base de datos
  -> la app muestra la imagen desde una CDN
```

El servidor no debe guardar archivos en su propio disco.

## 4. Tamaños recomendados

| Uso | Tamaño máximo | Formato | Peso objetivo |
|---|---:|---|---:|
| Avatar | 400 × 400 | WebP | 60–100 KB |
| Logo | 600 × 600 | WebP | 80–150 KB |
| Portada de negocio | 1600 × 900 | WebP | 250–400 KB |
| Producto | 1200 × 1200 | WebP | 150–300 KB |
| Evento | 1200 × 675 | WebP | 150–300 KB |
| Miniatura de tarjeta | 400 px de ancho | WebP | 40–80 KB |

Límites del servidor:

- Rechazar archivos de más de **2 MB** al recibirlos.
- Rechazar imágenes de más de **8000 px** por lado.
- Rechazar GIF animados. Para fotos, aceptar JPG, PNG y WebP.
- Volver a convertir todo a WebP. Así se quitan metadatos, ubicación GPS y
  código extraño.
- Guardar como máximo **1600 px** en el lado más largo.
- Generar una miniatura de **400 px** para listas y tarjetas.
- No aceptar SVG: puede contener código.

## 5. Dónde guardar las imágenes

### Opción A: Supabase Storage

Ventajas:

- Ya se usa Supabase para cuentas y base de datos.
- Se instala rápido y tiene permisos por bucket.
- Sirve para empezar.

Límites:

- El plan gratis incluye alrededor de **1 GB** de almacenamiento.
- El tráfico también tiene límite.
- Si la app crece, el plan de pago cuesta alrededor de **25 USD al mes**.
- Las transformaciones de imagen pueden ser un servicio aparte.

Recomendación: sirve para las primeras 300–500 fichas con imágenes pequeñas.

### Opción B: Cloudflare R2

Ventajas:

- **10 GB gratis** al mes.
- **Sin costo por salida de datos** (egress). Esto es importante con muchas
  visitas.
- Después del límite, cuesta alrededor de **0,015 USD por GB al mes**.
- Se puede usar con un dominio propio y caché de Cloudflare.

Desventajas:

- Hay que crear una cuenta y configurar claves S3.
- No tiene transformaciones de imagen incluidas; las miniaturas se generan en
  el servidor antes de subir.

Recomendación: es la mejor opción si se esperan más de 1.000 negocios o si las
fotos son parte central del producto.

### Opción C: Cloudinary u otro servicio de imágenes

Sirve si se quieren recortes y tamaños automáticos. Suele ser más caro cuando
hay mucho tráfico. No es necesario para empezar.

### Decisión práctica

1. Empezar con **Supabase Storage** si el lanzamiento es pequeño.
2. Usar **Cloudflare R2** si se espera crecimiento o mucho tráfico.
3. **Nunca usar el disco local** del servidor para imágenes de producción.

No cambiar de proveedor dos veces: crear una capa de almacenamiento con una
interfaz común (`guardar`, `borrar`, `urlPublica`) para poder migrar después.

## 6. Cuánto espacio puede ocupar

Ejemplo por negocio:

- Portada: 250 KB
- 4 productos: 4 × 150 KB = 600 KB
- 2 eventos: 2 × 150 KB = 300 KB
- Miniatura de cada imagen: unos 40 KB × 7 = 280 KB

Total aproximado: **1,4 MB por negocio**.

| Negocios | Espacio aproximado |
|---:|---:|
| 100 | 140 MB |
| 1.000 | 1,4 GB |
| 10.000 | 14 GB |

Con R2, 14 GB cuestan alrededor de **0,21 USD al mes** de almacenamiento, más
operaciones. La salida de datos no se cobra. Confirma siempre los precios
actuales antes de contratar.

## 7. Cambios que hay que hacer

### Hecho en la app

- [x] Instalar `expo-image-manipulator`.
- [x] Ayudante `src/lib/comprimirImagen.ts`: reduce el ancho, convierte a WebP
  y baja la calidad hasta el peso objetivo (avatar 400, portada 1600, producto
  y evento 1200). En web usa un lienzo del navegador.
- [x] Usarlo en `PerfilForm`, `NegocioForm` y `form-ui.tsx` antes de subir.
- [x] Rechazar la foto si el archivo final pasa de 2 MB.
- [x] Las funciones de subida devuelven `url` y `miniatura`.
- [x] Las tarjetas de negocio, producto y evento usan la miniatura de 400 px.

### Hecho en el backend

- [x] Añadir `sharp` como dependencia explícita.
- [x] Validar el contenido real con `sharp`, no solo el `Content-Type`.
- [x] Rechazar GIF animados y fotos de más de 8000 px por lado.
- [x] Convertir a WebP, corregir la orientación y quitar metadatos.
- [x] Generar la versión principal y la miniatura de 400 px.
- [x] Servir la imagen principal cuando se pide una miniatura que no existe
  (imágenes antiguas sin `-min`).
- [x] Capa de almacenamiento común (`src/server/almacenamiento.ts`) con
  `guardar`, `leer`, `borrar` y `urlPublica`; hoy usa disco local.
- [x] Borrar la imagen anterior (principal y miniatura) al cambiarla, solo si
  ninguna fila de la base la sigue usando.
- [x] Borrar los archivos de la cuenta al eliminarla (después de confirmar la
  transacción).

### Falta en el backend

1. Subir las dos versiones a Supabase Storage o R2 (hoy siguen en el disco del
   servidor).
2. Guardar en la base solo la clave, por ejemplo
   `negocios/<id>/<uuid>.webp`, no una URL completa.
3. Construir la URL pública con una variable de entorno:
   `IMAGENES_URL_BASE`.
4. Mantener `/uploads/...` solo como compatibilidad temporal para las imágenes
   viejas.

### Limpieza y control

- [x] Sin cuota por cuenta: se decidió no poner límite por cuenta y controlar
  el peso con la compresión (WebP con peso objetivo).
- [x] Script de limpieza de huérfanos: `node scripts/limpiar-huerfanos.mjs`.
  - Es el único lugar con la lógica de huérfanos; el servidor ya no la repite.
  - Sin opciones borra los archivos no usados con más de 24 horas.
  - `--simular` solo muestra lo que borraría; `--horas=N` cambia el margen.
  - Agrupa cada imagen con su miniatura y borra las dos juntas.
  - Lee `DATABASE_URL` del entorno o de `backend/.env.local`.
  - No borra un negocio con borrado lógico: sus imágenes siguen referenciadas.
- [ ] Programar el script en el servidor cada semana, por ejemplo con cron:
  `0 4 * * 0 cd /ruta/backend && node scripts/limpiar-huerfanos.mjs`.
- [ ] Revisar el espacio usado cada mes y poner una alerta si el disco baja
  de un límite.
- [ ] Guardar una copia de seguridad de la base y de las imágenes.
- [x] Servir las imágenes con caché larga e immutable.
- [x] No permitir que el usuario suba archivos sin sesión.

### Variables de entorno previstas

Para Supabase Storage:

```text
SUPABASE_SERVICE_ROLE_KEY=
IMAGENES_BUCKET=quetalla-imagenes
IMAGENES_URL_BASE=https://<proyecto>.supabase.co/storage/v1/object/public/quetalla-imagenes
```

Para R2:

```text
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=quetalla-imagenes
IMAGENES_URL_BASE=https://imagenes.quetalla.cu
```

Las claves nunca deben ir en la app ni en el repositorio.

## 8. Orden recomendado de trabajo

1. Medir cuánto ocupan hoy las imágenes y cuántas hay.
2. Elegir Supabase Storage o R2.
3. Crear el bucket y las claves.
4. Implementar la compresión en la app.
5. Implementar la conversión y las miniaturas en el backend.
6. Migrar las imágenes actuales.
7. Borrar los archivos viejos cuando todo funcione.
8. Limpieza automática de huérfanos. (Hecha en el script; falta programarla en
   el servidor. No hay cuota por cuenta.)
9. Probar con fotos reales de teléfono.

## 9. Medición con fotos reales

Antes de cambiar el almacenamiento, mide el ahorro. Desde la carpeta
`backend`:

```bash
node scripts/medir-imagenes.mjs C:/ruta/a/tus/fotos
```

El script usa la misma compresión que el servidor (`src/server/compresion-imagenes.mjs`:
WebP con peso objetivo y calidad que baja solo si hace falta). Muestra el peso
original, el WebP principal, la calidad final, la miniatura y el ahorro.
También se puede lanzar sin ruta para medir `data/uploads`.

Medición hecha el 13 de diciembre de 2026 con la única foto real guardada
(avatar de 57 KB):

| Archivo | Uso | Original | WebP | Miniatura | Ahorro |
|---|---|---:|---:|---:|---:|
| avatar existente | avatar | 57 KB | 12 KB | 11 KB | 78 % |

Es una foto ya pequeña. Con fotos de teléfono de 3–8 MB el ahorro esperado es
mucho mayor, pero **hay que medirlo con fotos reales antes de decidir**.

El 16 de diciembre de 2026 no hay fotos de teléfono en el proyecto: solo están
las imágenes de ejemplo de `backend/public/images`. La medición con fotos
reales de teléfono sigue pendiente.

El 25 de diciembre de 2026 se probó la compresión nueva con imágenes de
ejemplo: una portada de 1600 px pasó de 303 KB a 225 KB, y una de 1184 px de
producto, de 49 KB a 45 KB (calidad 80 %). La app no debe medirse con estas
imágenes: falta la prueba con fotos reales de teléfono.

## 10. Lo que viene faltando

### Imágenes

- [ ] Medir el ahorro con fotos reales de teléfono.
- [x] Actualizar `scripts/medir-imagenes.mjs` para que mida con la compresión
  nueva (peso objetivo); comparte el código con el servidor.
- [ ] Elegir el almacenamiento: Supabase Storage o Cloudflare R2.
- [ ] Crear el bucket y las claves.
- [ ] Subir las dos versiones al almacenamiento externo y guardar solo la clave
  en la base (ver "Falta en el backend").
- [ ] Migrar las imágenes que ya existen.
- [ ] Programar la limpieza de huérfanos en el servidor cada semana.
- [ ] Revisar el espacio usado cada mes y vigilar el disco.
- [ ] Configurar copia de seguridad de la base y de las imágenes.

Hecho: borrado al cambiar una imagen o al eliminar una cuenta, compresión WebP
con peso objetivo, sin cuota por cuenta y script de limpieza de huérfanos.

### Publicación y configuración

- [ ] Añadir `SUPABASE_SERVICE_ROLE_KEY` en el servidor para eliminar cuentas.
- [ ] Añadir `RESEND_API_KEY`, `EMAIL_FROM` y `NEXT_PUBLIC_SITE_URL` en
  producción para el correo de recuperación.
- [ ] Añadir en Supabase las URLs permitidas:
  `quetalla://nueva-contrasena` y
  `https://quetalla.cu/nueva-contrasena`.
- [ ] Probar el correo de recuperación en un teléfono real.
- [ ] Probar la eliminación de una cuenta real.
- [ ] Aplicar en producción las migraciones `002` (suspensión) y `003` (push).
- [ ] Configurar el proyecto EAS y las credenciales FCM
  (`EXPO_PUBLIC_EAS_PROJECT_ID`, `EXPO_ACCESS_TOKEN` y las claves de FCM).
- [ ] Probar una notificación push en un teléfono real.
- [ ] Indicar en Google Play la URL web de eliminación de cuenta.
- [ ] Publicar la web en el dominio final.
- [ ] Revisar los textos legales con un abogado.
- [ ] Revisar las pantallas nuevas a 390 px.
- [ ] Terminar la entrada con Google, que quedó para el final.
- [ ] Configurar copias de seguridad y acceso remoto a la base de producción.

## 11. Decisiones que faltan

- ¿Se empieza con Supabase Storage o con Cloudflare R2?
- ¿Se conservan las imágenes antiguas o se migran todas?
- ¿Quién revisa el espacio y las copias de seguridad cada mes?

Sin estas decisiones se puede avanzar, pero conviene tomarlas antes de mover
las imágenes actuales.
