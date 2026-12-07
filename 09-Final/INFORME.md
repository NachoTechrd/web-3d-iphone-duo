# iPhone Duo · Informe de diseño y verificación

La portada sitúa el teléfono blanco plata delante del nombre «iPhone Duo». Al desplazar la página, el dispositivo se endereza, se abre y deja espacio al mensaje «Una nueva perspectiva». El mismo gesto en sentido inverso lo cierra. En móvil, el titular aparece más arriba para que el recorte del teléfono permita leer el nombre completo.

![Recorrido de escritorio con apertura, cámara, tres usos y cierre](capturas/recorrido-escritorio.jpg)

## Del prototipo a la campaña

La versión anterior presentaba la introducción y la fotografía en columnas, con la apertura en otra sección. La versión actual enlaza la fotografía inicial y el primer fotograma en una sola escena fija. El recorte conserva el perfil de la bisagra, los botones y el acabado del original. Después de la galería y del despiece conceptual, el visitante controla un fragmento de vídeo con tres momentos de uso del teléfono abierto.

| Momento | Escritorio · 1440 × 900 | Móvil · 390 × 844 |
| --- | --- | --- |
| Portada anterior | [Antes](antes/escritorio.png) | [Antes](antes/móvil.png) |
| Portada final | [Portada](capturas/escritorio-portada.png) | [Portada](capturas/movil-portada.png) |
| Apertura al 25 % | [Fotograma](capturas/escritorio-apertura-25.png) | [Fotograma](capturas/movil-apertura-25.png) |
| Apertura al 50 % | [Fotograma](capturas/escritorio-apertura-50.png) | [Fotograma](capturas/movil-apertura-50.png) |
| Apertura al 75 % | [Desplegado](capturas/escritorio-apertura-75.png) | [Desplegado](capturas/movil-apertura-75.png) |
| Fin de la escena fija | [Composición final](capturas/escritorio-apertura-100.png) | [Composición final](capturas/movil-apertura-100.png) |
| Producto en detalle | [Cámaras](capturas/escritorio-detalles.png) | [Cámaras](capturas/movil-detalles.png) |
| Cámara trasera montada | [Macro](capturas/escritorio-camara-0.png) | [Macro](capturas/movil-camara-0.png) |
| Separación de las capas | [Punto medio](capturas/escritorio-camara-50.png) | [Punto medio](capturas/movil-camara-50.png) |
| Despiece conceptual abierto | [Cuatro capas](capturas/escritorio-camara-100.png) | [Cuatro capas](capturas/movil-camara-100.png) |
| Entretenimiento | [Escena](capturas/escritorio-entretenimiento.png) | [Escena](capturas/movil-entretenimiento.png) |
| Productividad | [Escena](capturas/escritorio-productividad.png) | [Escena](capturas/movil-productividad.png) |
| Multitarea | [Pantalla compartida](capturas/escritorio-multitarea.png) | [Pantalla compartida](capturas/movil-multitarea.png) |
| Cierre y consulta | [Cierre](capturas/escritorio-cierre.png) | [Cierre](capturas/movil-cierre.png) |

Los porcentajes corresponden al recorrido de la escena fija. Los dos tamaños muestran la compilación de producción en Chromium. También está disponible la [hoja visual móvil](capturas/recorrido-movil.jpg).

## Verificación

La compilación de producción se verifica con las pruebas de navegador del proyecto. Cubren la apertura y el retorno, las cuatro vistas de detalle, el avance y retroceso del vídeo, las pestañas con teclado y el enlace de consulta. También comprueban el encuadre panorámico, la transición reversible al cierre, la iluminación con el puntero, la posición de las capas de la cámara y los modos de lectura estática.

### Cámara trasera

«Precisión en cada lente» amplía el capítulo de diseño. El exterior utiliza la vista trasera y el macro aprobados. La lente, la óptica, el sensor y la estructura se separan sobre un mismo eje mientras la segunda cámara permanece montada. La composición interna es una interpretación visual. La escena reutiliza los WebP del proyecto y anima las capas con GSAP y ScrollTrigger.

La apertura utiliza 92 fotogramas WebP de 840 × 648 que suman 1,55 MB. El reproductor prioriza la posición solicitada, limita la carga a tres imágenes simultáneas y conserva los catorce fotogramas más próximos tras cada actualización. La revisión se realizó en navegador de escritorio con emulación de móvil.

Durante la revisión se elevó el título móvil, se ajustó el fundido del reflejo para conservar las esquinas de la pantalla abierta y se aisló la vista trasera sobre el fondo perla del cierre.

## Referencias consultadas

La puesta en escena del producto y el uso de espacio negativo se contrastaron con el caso de [Aether 1](https://www.itsoffbrand.com/our-work/aether1). Para la animación se revisaron las categorías de texto e interacción de [React Bits](https://reactbits.dev/) y [Aceternity UI](https://ui.aceternity.com/), junto con la documentación de [secuencias GSAP](https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub/) y [GSAP en Context7](https://context7.com/greensock/gsap).

Playwright MCP pudo navegar por React Bits y GSAP. Aether 1 y Aceternity se consultaron mediante la lectura web. Awwwards agotó el tiempo de carga.

## Recursos y contacto pendientes

Los acercamientos a las dos lentes y a la bisagra proceden del storyboard. La sección de usos muestra los segundos 16 a 38 de `Introducing-the-new-iPhone-Duo.mp4`. El vídeo web dura 22 segundos. Los medios se pueden reproducir con el [generador del proyecto](../01-Web/scripts/media.mjs).

El único dato comercial pendiente es el número real de WhatsApp de NachoTechRD. Se configura en [contacto.js](../01-Web/public/contacto.js). La [copia de la versión anterior](version-anterior.zip) incluye sus fuentes, medios, pruebas y compilación.

## Actualizaciones para la guía de Word

Conserva los prompts originales como historial de producción. Debajo de cada uno, añade un párrafo titulado **Resultado en la web** y una captura del navegador con un pie que explique qué debe mirar el lector.

Para que el panel de navegación de Word sirva de guion, aplica **Título 1** a los pasos principales y **Título 2** a los apartados 5A–5E. Hay siete párrafos con estilo Título 1 sin texto. Cámbialos a estilo Normal conservando cualquier imagen anclada. Para presentar, abre cada paso por su título y lee el resultado antes de entrar en el prompt.

| Dónde | Qué conviene documentar |
| --- | --- |
| Paso 01 · Estructura | Después del árbol propuesto, muestra la estructura utilizada. La aplicación vive en `web-iphone-duo/01-Web/`. Allí están `index.html`, `style.css` y `main.js`. Los originales están en `03-Recursos/` y los medios que carga la página, en `01-Web/public/media/`. La web utiliza Vite, JavaScript y GSAP con ScrollTrigger. |
| Pasos 03B y 03C · Imágenes | Conserva los nombres de los prompts como referencia histórica. En los pies del resultado indica los nombres locales exactos, `duo-close.png` para el dispositivo cerrado y `duo-open.jpg` para el abierto. |
| Paso 04 · Apertura | Distingue el ajuste de generación anotado en la guía del archivo utilizado. El MP4 local mide 1920 × 1080, dura 8,96 s y tiene 24 fotogramas por segundo. Para la web se extrajeron 92 imágenes WebP. |
| Paso 5A · Primera web | La hoja de nueve capturas documenta esa primera versión. Consérvala con ese pie y usa la [hoja actual](capturas/recorrido-escritorio.jpg) para presentar el resultado de todo el proyecto. |
| Paso 5B · Cámara | El despiece está integrado en el tercer capítulo. La segunda cámara permanece montada. Los rótulos identifican lente, óptica, sensor y estructura. Describe el interior como interpretación conceptual. |
| Paso 5C · Usos | La hoja con muchas viñetas sirve como referencia del movimiento. Añade una captura de la web con las pestañas visibles. El contenido del teléfono se ve en vídeo y la página controla el tiempo del clip mediante el scroll. Las tres pestañas permiten saltar a cada tramo. |
| Paso 5D · Movimiento | Muestra la ida y la vuelta con el mismo gesto. El título y los encuadres responden al desplazamiento. Al mover el puntero sobre la galería cambia la luz. La preferencia de movimiento reducido da acceso a vistas fijas. |
| Paso 5E · Cierre | Añade la captura del fondo perla y el botón «Consultar disponibilidad». Mientras el número de WhatsApp esté vacío, el botón lleva al aviso local. |

**Texto para pegar al final del paso 5C**

> Para mostrar el teléfono abierto, usamos 22 segundos del vídeo de presentación. Al deslizar, el visitante recorre Entretenimiento, Productividad y Multitarea. También puede elegir una escena con las pestañas. Cuando el visitante cambia de dirección rápidamente, la web conserva la última posición solicitada mientras el navegador prepara la imagen anterior. El rótulo acompaña el cambio con un fundido corto.

**Guion de unos 30 segundos para presentar la web**

> Partimos de una hoja de seis vistas para mantener el mismo teléfono durante todo el proyecto. En la portada puedo abrirlo al bajar y cerrarlo al subir. Después me acerco a una cámara y separo sus cuatro capas. Con el teléfono abierto, elijo entre tres ejemplos de uso. Al final aparece la vista trasera sobre fondo perla y el acceso a la consulta de disponibilidad.
