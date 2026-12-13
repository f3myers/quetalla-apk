# Imágenes y pendientes

Última revisión: 13 de diciembre de 2026.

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
- La app envía a `POST /api/perfil/avatar`, `/api/empresario/negocios/imagen`,
  `/api/empresario/productos/imagen` y `/api/empresario/eventos/imagen`. La
  respuesta incluye `url` y `miniatura`.
- Solo se guarda una imagen por negocio (portada), producto, evento y perfil.
- Al cambiar una imagen, el archivo anterior **no se borra**.
- Al eliminar una cuenta o un negocio, se borran algunas referencias en la
  base, pero **no todos los archivos del disco**.
- No hay cuota por cuenta, control de espacio ni copia de seguridad de los
  archivos.

## 2. Riesgos actuales

1. **El disco se llena.** Una foto de teléfono puede pesar 3–8 MB. Aunque la
   app baja la calidad, sigue guardando imágenes grandes.
2. **Los archivos se pierden.** Muchos servicios (Vercel, Render, contenedores)
   borran el disco al reiniciar o desplegar. `data/uploads` no es almacenamiento
   permanente.
3. **El servidor sirve las imágenes.** Cada visita hace que el servidor lea el
   archivo completo. Eso gasta memoria y ancho de banda.
4. **No hay limpieza.** Cambiar una portada deja el archivo viejo para siempre.
5. **No hay copia de seguridad.** Si se pierde el disco, se pierden las fotos.
6. **No hay control de abuso.** Una cuenta puede subir archivos hasta llenar el
   espacio disponible.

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

- Portada: 350 KB
- Logo: 100 KB
- 4 productos: 4 × 250 KB = 1 MB
- 2 eventos: 2 × 300 KB = 600 KB
- Miniatura de cada imagen: unos 60 KB × 8 = 480 KB

Total aproximado: **2,5 MB por negocio**.

| Negocios | Espacio aproximado |
|---:|---:|
| 100 | 250 MB |
| 1.000 | 2,5 GB |
| 10.000 | 25 GB |

Con R2, 25 GB cuestan alrededor de **0,38 USD al mes** de almacenamiento, más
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

### Hecho en el backend

- [x] Añadir `sharp` como dependencia explícita.
- [x] Validar el contenido real con `sharp`, no solo el `Content-Type`.
- [x] Rechazar GIF animados y fotos de más de 8000 px por lado.
- [x] Convertir a WebP, corregir la orientación y quitar metadatos.
- [x] Generar la versión principal y la miniatura de 400 px.

### Falta en el backend

1. Subir las dos versiones a Supabase Storage o R2 (hoy siguen en el disco del
   servidor).
2. Guardar en la base solo la clave, por ejemplo
   `negocios/<id>/<uuid>.webp`, no una URL completa.
3. Construir la URL pública con una variable de entorno:
   `IMAGENES_URL_BASE`.
4. Borrar el archivo anterior cuando se cambie una imagen.
5. Borrar los archivos del usuario cuando se elimine la cuenta.
6. Mantener `/uploads/...` solo como compatibilidad temporal para las imágenes
   viejas.

### Limpieza y control

- Ejecutar un trabajo semanal que busque archivos sin referencia en la base.
- Poner una cuota: por ejemplo, 20 imágenes y 10 MB por cuenta.
- Revisar el espacio usado cada mes.
- Guardar una copia de seguridad de la base y de las imágenes.
- Servir las imágenes con caché larga e immutable.
- No permitir que el usuario suba archivos sin sesión.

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
8. Añadir cuotas y limpieza automática.
9. Probar con fotos reales de teléfono.

## 9. Medición con fotos reales

Antes de cambiar el almacenamiento, mide el ahorro. Desde la carpeta
`backend`:

```bash
node scripts/medir-imagenes.mjs C:/ruta/a/tus/fotos
```

El script muestra el peso original, el WebP principal, la miniatura y el
ahorro. También se puede lanzar sin ruta para medir `data/uploads`.

Medición hecha el 13 de diciembre de 2026 con la única foto real guardada
(avatar de 57 KB):

| Archivo | Uso | Original | WebP | Miniatura | Ahorro |
|---|---|---:|---:|---:|---:|
| avatar existente | avatar | 57 KB | 12 KB | 11 KB | 78 % |

Es una foto ya pequeña. Con fotos de teléfono de 3–8 MB el ahorro esperado es
mucho mayor, pero **hay que medirlo con fotos reales antes de decidir**.

## 10. Lo que viene faltando

### Imágenes

- [ ] Medir el ahorro con fotos reales de teléfono.
- [ ] Elegir el almacenamiento: Supabase Storage o Cloudflare R2.
- [ ] Crear el bucket y las claves.
- [ ] Migrar las imágenes que ya existen.
- [ ] Borrar archivos al cambiar una imagen.
- [ ] Borrar archivos al eliminar una cuenta.
- [ ] Añadir cuota por cuenta y limpieza de huérfanos.
- [ ] Configurar copia de seguridad y vigilancia de espacio.

### Publicación y configuración

- [ ] Añadir `SUPABASE_SERVICE_ROLE_KEY` en el servidor para eliminar cuentas.
- [ ] Añadir en Supabase las URLs permitidas:
  `quetalla://nueva-contrasena` y
  `https://quetalla.cu/nueva-contrasena`.
- [ ] Probar el correo de recuperación en un teléfono real.
- [ ] Probar la eliminación de una cuenta real.
- [ ] Aplicar en producción las migraciones `002` (suspensión) y `003` (push).
- [ ] Configurar el proyecto EAS y las credenciales FCM.
- [ ] Probar una notificación push en un teléfono real.
- [ ] Indicar en Google Play la URL web de eliminación de cuenta.
- [ ] Publicar la web en el dominio final.
- [ ] Revisar los textos legales con un abogado.
- [ ] Revisar las pantallas nuevas a 390 px.
- [ ] Terminar la entrada con Google, que quedó para el final.
- [ ] Configurar copias de seguridad y acceso remoto a la base de producción.

## 11. Decisiones que faltan

- ¿Se empieza con Supabase Storage o con Cloudflare R2?
- ¿Cuántas imágenes puede publicar cada negocio?
- ¿Se conservan las imágenes antiguas o se migran todas?
- ¿Quién revisa el espacio y las copias de seguridad cada mes?

Sin estas decisiones se puede avanzar, pero conviene tomarlas antes de mover
las imágenes actuales.
