# Boda Karmen y Marcos

Web de la boda: información del evento, itinerario, alojamiento, cuenta atrás y galerías de fotos (fotógrafa, fotomatón, ONCE y analógicas) y vídeos.

## Estructura

```
index.html              Página principal
css/styles.css          Estilos
js/                     Scripts (galerías, carrusel, vídeos, descargas, animaciones)
images/                 Fotos del carrusel
FOTOMATON/              Fotos del fotomatón
ONCE/                   Fotos de la fiesta de ONCE
FOTOGRAFA DEFINITIVO/   Fotos de la fotógrafa (solo derivados versionados)
ANALOGICA/              Fotos analógicas
tools/                  Utilidades (optimización de imágenes)
```

## Fotos: originales + versiones optimizadas

Las fotos originales pesan 1-4 MB cada una, demasiado para mostrarlas en una cuadrícula. Por cada imagen hay tres derivados:

| Derivado | Formato | Tamaño máx. | Uso | Peso típico |
|----------|---------|-------------|-----|-------------|
| `thumbs/` | WebP | 480 px | cuadrículas (miniaturas) | 15-20 KB |
| `large/` | WebP | 1600 px | carrusel y pantalla completa | 50-200 KB |
| `jpg/` | JPG | 1600 px | ZIP de descarga | 130-430 KB |

Estructura: `FOTOMATON/thumbs/<nombre>.webp` junto al original
`FOTOMATON/<nombre>.jpg` (igual en `ONCE/`, `FOTOGRAFA DEFINITIVO/` e `images/`).

**Al añadir fotos nuevas** hay que regenerar los derivados:

```bash
python tools/optimize-images.py          # solo procesa lo nuevo o modificado
python tools/optimize-images.py --force  # regenera todo
```

Para las galerías ONCE y Fotógrafa, además, hay que regenerar su listado de fotos para que la web las muestre:

```bash
node tools/list_once_files.js
node tools/list_fotografia_files.js
```

Requiere Python con Pillow (`pip install pillow`). Los originales nunca se modifican y, si falta un derivado, la web carga automáticamente el original.

> Importante: al publicar, sube también las carpetas `thumbs/`, `large/` y `jpg/`. Sin ellas la página sigue funcionando, pero cargando los archivos grandes.

En la galería de la Fotógrafa los **originales no se versionan** (3,15 GB): `.gitignore` los excluye y el repositorio solo guarda los derivados (unos 520 MB). Los originales se consultan desde la carpeta de Google Drive enlazada en la propia sección.

## Descargar todas las fotos

El botón «Descargar todas las fotos» de cada galería descarga los derivados `jpg/` (JPG 1600 px, calidad 90) en un único ZIP: son las mismas fotos en JPG, pero pesan menos que los originales (52 MB frente a 183 MB en Fotomatón, 139 MB frente a 640 MB en ONCE, 340 MB frente a 3,2 GB en Fotógrafa y 9 MB frente a 14 MB en Analógicas), así que la descarga es bastante más rápida.

- Se piden 8 fotos en paralelo y el ZIP se crea sin recomprimir (STORE).
- JSZip solo se descarga al pulsar el botón.
- Si un derivado faltara, esa foto se descarga desde el original.
- Para una foto suelta se abre a pantalla completa y se usa su botón de descarga. En la Fotógrafa descarga el JPG 1600 px, porque los originales no están publicados; en el resto de galerías descarga el original.

En las galerías de Fotógrafa, Fotomatón, ONCE y Analógicas hay además un botón con el icono de Google Drive que abre en una pestaña nueva la carpeta compartida en Drive:

- Fotógrafa: `https://drive.google.com/drive/u/1/folders/1EDFrfiK0ZZBR0JQRH-wjmnjoNcZKWbTj`
- Fotomatón: `https://drive.google.com/drive/folders/1gCyfQvi8rvqftEQzFQNRsxYBGfLNpsya`
- ONCE: `https://drive.google.com/drive/folders/1S4ECepDiwBwwHeUbjnKLsizZyC5BH4E5`
- Analógicas: `https://drive.google.com/drive/folders/1_y9UIquKaiU5bJDyntmctahUvfQjEToX`

Encima de la galería de la Fotógrafa hay una banda suave con el enlace a la carpeta completa de Drive, que reúne todas las carpetas anteriores:
`https://drive.google.com/drive/folders/1IpDIvWtU8tJBCXN55kS_9YNKsidmpKio`.

## Ir a una página concreta

Cada galería paginada (Fotomatón, ONCE, Fotógrafa y Analógicas) tiene, junto a las flechas de navegación, un campo «Ir a» con su botón «Ir». Escribe el número de página y pulsa «Ir» (o Intro) para saltar directamente a esas fotos.

- El número se ajusta siempre al rango válido: si pides la 73 en una galería de 34 páginas, se muestra la 34.
- Si el campo se deja vacío, se mantiene la página actual.
- El campo se actualiza solo al usar las flechas o el salto de página.

## Vídeos

Los vídeos se incrustan desde YouTube en una sección propia (`#videos`), debajo de las fotos. La miniatura es una imagen ligera y el reproductor solo se carga al pulsar sobre el vídeo, así que la página no se ralentiza ni envía cookies de YouTube hasta que alguien quiere verlo.

Los vídeos están en el array `VIDEOS` de `js/videos.js`. Para añadir otro, copia una línea y cambia el `id` (lo que va después de `v=` en la URL de YouTube) y el título:

```js
[
    { id: 'hF9qQVC2RLo', title: 'Trailer boda Karmen y Marcos' },
    { id: 'C-P4DwEVHZM', title: 'Preparativos boda Karmen y Marcos' },
    { id: 'Xnpr7TII-vA', title: 'Ceremonia boda Karmen y Marcos' },
    // Este también está limitado por derechos de autor: se abre en YouTube.
    { id: 'kN8fvHFXORw', title: 'Micro abierto boda Karmen y Marcos', external: true },
    { id: 'a7eblcFvjLo', title: 'Baile folk boda Karmen y Marcos' },
    { id: 'txN5UHVvgvo', title: 'Concurso boda Karmen y Marcos' },
    // Nueva cena
    { id: 'MfkcyOxlZls', title: 'Cena boda Karmen y Marcos' }, // `external: true` si YouTube bloquea la inserción
    // `external: true` abre el vídeo en YouTube: este tiene la inserción
    // bloqueada por derechos de autor y no se puede reproducir incrustado.
    { id: 'AiNBg9MAQVw', title: 'Concierto AcanoA', external: true }
]
```

Si un vídeo tiene la inserción desactivada en YouTube (error 150 del reproductor, normalmente por una reclamación de derechos de autor sobre la música), se marca con `external: true` en el array: la tarjeta se ve igual que las demás, pero al pulsar el play se abre el vídeo en YouTube en una pestaña nueva. Si más adelante se desbloquea, basta con quitar esa marca para que vuelva a reproducirse dentro de la página.

Si el bloqueo no se ha marcado a mano, el reproductor detecta el error y restaura la miniatura con un enlace a YouTube en lugar del cartel de error.

## Publicación

El sitio se publica desde la rama `boda` del repositorio `MarcosArranz/boda-carmen-marcos`.