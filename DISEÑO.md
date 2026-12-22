# Diseño de Taller

Lineamientos para que la app se sienta suave, ordenada y profesional, sin cambiar de lugar lo que el usuario ya conoce. Valen para cualquier cambio visual en `index.html`.

La referencia es la app de música [Koda](https://github.com/Ivorisnoob/Koda) (Material 3 Expressive). De ella se toman ideas de forma, color y movimiento; no se copia código.

## Principios

1. **Las cosas no cambian de lugar.** El usuario ya se adaptó a la ubicación de cada botón y apartado. Se mejora cómo se ven y cómo se mueven, no dónde están.
2. **El movimiento explica.** Una animación muestra de dónde viene o a dónde va algo. Si no explica nada, sobra.
3. **Nada hace esperar.** Ninguna animación dura más de 400 ms ni bloquea un toque.
4. **Mesura.** Sonidos, vibración y color fuerte solo donde significan algo. Si todo suena, vibra o brilla, nada destaca.

## Valores de movimiento

Se definen una sola vez en `:root` y toda animación usa estos valores. No se escriben duraciones ni curvas sueltas.

| Valor | Uso |
|---|---|
| `--dur-rapido: 150ms` | Aparecer o desaparecer, presionar, toasts |
| `--dur-base: 240ms` | Deslizar entre apartados, abrir el panel del asistente |
| `--dur-lento: 400ms` | El ✓ de guardado, cambios grandes de pantalla |
| `--ease-salida: cubic-bezier(.2,0,0,1)` | Entradas, deslizados, todo lo que llega |
| `--ease-rebote: cubic-bezier(.34,1.4,.64,1)` | Respuesta al toque, píldoras que se mueven a la opción elegida |

Todo el movimiento va dentro de `@media (prefers-reduced-motion:no-preference)`. Si el teléfono pide reducir movimiento, la app cambia de estado sin animar.

## Respuesta al toque

- Todo botón se achica levemente al presionarlo (`scale(.96)`) y vuelve con `--ease-rebote`.
- Los botones redondos de ícono pueden achicarse más (`scale(.9)`), porque son pequeños.
- El estado presionado nunca cambia el tamaño del espacio que ocupa el botón: solo su `transform`.

## Navegación

- **Pestañas de abajo:** el contenido entra deslizándose unos 28 px desde el lado de la pestaña elegida, con fundido, en `--dur-base`.
- **Ir más adentro** (abrir un cliente, editar un registro): la pantalla nueva entra desde la derecha.
- **Volver:** la pantalla anterior asoma desde la izquierda, recorriendo solo un tercio de la distancia.
- **Barra de abajo (modo isla):** flota en una píldora a 12 px del borde (más la barra de gestos), con ícono sobre el texto. Las pestañas no se mueven: solo el fondo suave de la pestaña activa se desliza de una a otra.
- **Botón Atrás de Android:** cierra lo que está encima (asistente, edición, detalle) antes de salir, como ya lo hace.

## Superficies y formas

- **Radios:** 12 px para campos, 20 px para tarjetas y forma de píldora para chips, selectores y botones principales.
- **Separación por tono, no por borde:** las tarjetas se distinguen del fondo por su color. Los bordes grises se reservan para campos de texto.
- **Listas agrupadas:** las filas de Clientes e Historial van juntas dentro de una tarjeta, separadas por divisores internos que no llegan al borde.
- **Íconos:** de [Lucide](https://lucide.dev) (licencia ISC), dibujados como SVG en línea con `ico(nombre)`. Sin emojis en la interfaz.
- **Sombras:** solo en lo que flota sobre el contenido (barra isla, burbuja del asistente, panel, toast). Las tarjetas no llevan sombra.

## Color

- El acento (`--accent`) marca solo lo seleccionado o la acción principal de la pantalla. No se usa como decoración.
- Hay un solo botón principal por pantalla.
- Los colores se toman siempre de las variables de `:root`. No se escriben colores sueltos en el HTML generado.

## Tipografía

- El nombre "Maestranza Espinoza" va en Pacifico (`--font-marca`), centrado, en el encabezado y en la pantalla de carga. Solo el nombre usa esa fuente.
- Todo lo demás va en Roboto (`--font`): títulos de sección, nombres de clientes, botones y textos.
- Pacifico está en `fuentes/` con su licencia (SIL Open Font License) y viaja dentro de la app, así que no depende de internet.

## Ícono

- El ícono es el logo de la maestranza sin el círculo, negro sobre blanco. El mismo dibujo va en el teléfono, el splash, la pantalla de carga y la pestaña del navegador.
- En Android es adaptable: fondo y dibujo van separados, y cada teléfono recorta la forma (cuadrado redondeado, círculo u otra). El dibujo se mantiene dentro de la zona segura.
- `icono.svg` es la versión cuadrada con bordes redondeados. Android usa `drawable/ic_launcher_foreground.xml`.

## Ancho de pantalla

- La página nunca se desliza hacia los lados. Tiene que caber desde 320 px de ancho y con la letra del sistema agrandada.
- El diseño se acomoda al contenido, no a anchos fijos: los cuadros de totales pasan a ocupar la fila cuando el monto no cabe en la mitad, y el monto de una lista baja de línea.
- Una tabla que no cabe se muestra apilada: cada fila es un bloque con sus datos hacia abajo.
- Los nombres largos se cortan en varias líneas. Nunca se achica la letra del contenido para que quepa; solo la de la barra de abajo.

## Ajustes

- El botón de engranaje, junto al de sonido, abre una ventana que sale del encabezado. Se cierra con la ✕, tocando afuera o con Atrás.
- El tamaño de letra se elige de 14 a 28 px (normal: 18) y queda guardado en el teléfono. Todo tamaño de texto de lectura se multiplica por `--letra`.
- La letra de la ventana no cambia con el ajuste, para que el control no se mueva bajo el dedo.
- La revisión de actualizaciones aparece solo en la app y solo consulta cuando se toca el botón.

## Selección animada

En los selectores de dos opciones ("Trabajo nuevo / Continuar trabajo", "Mañana / Tarde") y en los chips, el fondo de color se desliza hacia la opción elegida con `--ease-rebote`, en vez de saltar.

## Carga

- **Al abrir la app:** una pantalla de carga que continúa el splash de Android (mismo ícono, mismo fondo, mismo lugar), con el nombre de la app y tres puntos que se mueven en ola. Si tarda más de 4 s aparece "Conectando con la planilla…". Con "reducir movimiento" los puntos solo cambian de intensidad.
- **Dentro de un apartado** (por ejemplo, al pedir más datos): no se reemplaza el contenido por "Cargando…". Se muestran bloques que laten con la forma de las tarjetas que van a llegar.
- El encabezado y la barra de abajo aparecen de inmediato: no esperan a los datos.
- Los bloques laten lento (900 ms) y todos al mismo ritmo, para que la pantalla no parpadee.
- Al llegar los datos, nada salta de lugar: los bloques ocupan el mismo espacio que el contenido real.

## Entradas escalonadas

- Al llegar a un apartado, las tarjetas y filas aparecen una tras otra, con 30 a 40 ms de diferencia, máximo 6 elementos.
- **Solo al llegar a un apartado.** La app redibuja la página completa muy seguido (al escribir, al guardar, al recibir datos), así que la animación tiene que activarse solo cuando cambia el apartado, nunca en cada repintado.

## Sonido y vibración

Solo en la app Android, y con el botón de silencio respetado.

| Acción | Sonido | Vibración |
|---|---|---|
| Guardar registro | Dos notas que suben | Corta |
| Empezar a grabar | Tono que sube | Corta |
| Detener grabación | Tono que baja | Corta |
| Respuesta del asistente | Campanita suave, a bajo volumen | No |
| Error | Tono grave | No |
| Navegar, abrir o cerrar | No | No |

Los sonidos se generan con Web Audio, sin archivos.

## Calidad de vida

- Recordar la posición del scroll de cada apartado al volver a él.
- Un repintado nunca borra lo que se está escribiendo ni quita el foco del campo.
- Los toasts suben desde abajo, duran lo suficiente para leerse y nunca tapan el botón Guardar.
- Las acciones que borran algo piden confirmación.
- Los botones de solo ícono llevan siempre `aria-label`.

## Web y app

- **Íconos, formas y colores:** iguales en la web y en la app.
- **Animaciones, sonidos y vibración:** solo en la app (clase `en-app`). La web sigue siendo sobria.
