# Taller

Registro de trabajos del taller. La página es `index.html` (se publica con GitHub Pages) y el servidor es el Apps Script de la planilla (ver `apps-script/`).

## App Android (alternativa a la web)

La web sigue igual: el mismo enlace personal en el navegador funciona como siempre. Además hay una app Android hecha con [Capacitor](https://capacitorjs.com) que lleva adentro el mismo `index.html` y habla con el mismo Apps Script.

Solo dentro de la app hay:

- Sonidos cortos al guardar, al empezar y terminar de grabar, al recibir la respuesta del asistente y cuando algo falla. El botón 🔊 / 🔇 de arriba los silencia (queda guardado).
- Un ✓ animado al guardar, el botón de grabar late mientras graba y las respuestas del asistente aparecen deslizándose.
- La primera vez pide pegar el enlace personal (el mismo del navegador) y lo recuerda.
- El botón Atrás del teléfono cierra el asistente o vuelve a Registrar antes de salir.

### Descargar el APK

Las versiones publicadas están en **Releases** (por ejemplo `v0.1`), con el `.apk` listo para bajar desde el teléfono. Para publicar una nueva, se sube una etiqueta `vX.Y` y GitHub Actions arma la release sola.

Cada cambio en `main` (y cada PR) compila la app en GitHub Actions:

1. En GitHub, pestaña **Actions** → **APK Android** → la ejecución más reciente con ✓ verde.
2. Abajo, en **Artifacts**, descarga **Taller-apk** (es un .zip con `Taller.apk` adentro).
3. Pasa `Taller.apk` al teléfono, ábrelo y acepta instalar desde esa fuente.

Es un APK de prueba (firma "debug"). Cada compilación usa una firma distinta, así que para actualizar hay que desinstalar la versión anterior y volver a pegar el enlace.

### Compilar en el computador (opcional)

Necesita Node 24, JDK 21 y el SDK de Android.

```sh
npm ci
npm run android          # copia index.html a la app
cd android && ./gradlew assembleDebug
```

Si cambias `index.html`, vuelve a correr `npm run android` antes de compilar.
