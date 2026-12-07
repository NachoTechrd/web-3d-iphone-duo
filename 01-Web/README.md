# iPhone Duo · NachoTechRD

Experiencia de producto en cinco capítulos. Vite sirve la página y compila los módulos de GSAP y ScrollTrigger. La secuencia, las fotografías y la fuente Space Grotesk se sirven desde el proyecto.

## Ejecutar

Desde esta carpeta, con Node 22.12 o posterior y npm:

```sh
npm ci
npm run dev
```

Para revisar la versión de producción:

```sh
npm run build
npm test
npm run preview
```

La compilación está en `dist/`. Las pruebas abren Chrome o Edge con Playwright. En otro entorno, define `CHROME_PATH` con la ruta al ejecutable de Chromium. Las capturas se guardan en `../09-Final/capturas/`.

## Contacto

Edita `telefono` y, si lo deseas, `mensaje` en [public/contacto.js](public/contacto.js). El teléfono debe incluir el prefijo internacional y contener solo dígitos. Con un número válido, los dos enlaces de disponibilidad abren WhatsApp con el texto preparado. Mientras el campo está vacío, el visitante ve el estado del canal en el cierre. Después de compilar también se puede editar `dist/contacto.js` directamente.

## Reproducir los recursos

Los WebP están incluidos. Para regenerarlos a partir de los archivos de `../03-Recursos/`, usa `npm run assets` con FFmpeg y Python 3 en el PATH. El trazado de las siluetas está en [scripts/silueta.py](scripts/silueta.py).

| Fuente | Uso |
| --- | --- |
| `duo-close.png` | Silueta de portada con canal alfa |
| `duo-opening.mp4` | Secuencia de apertura y vista desplegada |
| `Introducing-the-new-iPhone-Duo.mp4` | Recorte 00:16–00:38 para la demostración sincronizada con scroll |
| `duo-open.jpg` | Imagen abierta de referencia y recorte del paisaje utilizado en el prototipo |
| `Storyboard-vert.png` | Dirección de arte y encuadres de las cámaras y la bisagra |
| Hoja de vistas del móvil plegable plateado | Vista trasera de la galería y silueta del cierre |

La escena fija usa scroll nativo. El primer 20 % recoge el titular y endereza el teléfono. La apertura recorre los 92 fotogramas entre el 20 % y el 75 %. El tramo final reserva espacio para el mensaje. Con movimiento reducido, ahorro de datos compatible, JavaScript desactivado, falta de canvas o error de imagen, la lectura incluye vistas fijas del teléfono cerrado y abierto.

La sección Posibilidades utiliza un recorte optimizado de 22 segundos del video de presentación. El desplazamiento recorre el metraje en orden y actualiza las etiquetas Entretenimiento, Productividad y Multitarea según sus escenas; el archivo se regenera con `npm run assets`.

El [informe visual](../09-Final/INFORME.md) incluye las capturas anteriores y finales, las comprobaciones y los recursos utilizados. La [copia anterior](../09-Final/version-anterior.zip) conserva tanto las fuentes como su compilación.
