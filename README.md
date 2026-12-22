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

Las versiones publicadas están en **Releases** (por ejemplo `v0.1`), con el `.apk` listo para bajar desde el teléfono. Para publicar una nueva, crea una release en GitHub y Actions le adjunta el APK solo.

Cada cambio en `main` (y cada PR) compila la app en GitHub Actions:

1. En GitHub, pestaña **Actions** → **APK Android** → la ejecución más reciente con ✓ verde.
2. Abajo, en **Artifacts**, descarga **Taller-apk** (es un .zip con `Taller.apk` adentro).
3. Pasa `Taller.apk` al teléfono, ábrelo y acepta instalar desde esa fuente.

### Actualizar

Baja el APK nuevo e instálalo encima del anterior: el enlace y los ajustes se conservan. Las versiones 0.1, 0.2 y 0.2.1 usaban firma de prueba, así que desde ellas hay que desinstalar una última vez y volver a pegar el enlace.

En la app, **Ajustes** (el engranaje de arriba) → **Buscar actualización** compara la versión instalada con `version.json`, que está en la página web, y ofrece descargar la más nueva. Actions actualiza ese archivo solo, con un commit en `main`, al publicar una release. Para que funcione, la etiqueta de la release debe ser el número de versión (por ejemplo `0.2.4`), igual al `versionName`, y la release debe tener el `.apk` adjunto.

### Firma

Actions firma todos los APK con la misma clave, guardada en los Secrets `ANDROID_KEYSTORE_BASE64` (el archivo en base64) y `ANDROID_KEYSTORE_PASSWORD`. El alias es `taller`. La clave nunca va en el repo.

GitHub no permite leer un Secret después de guardarlo: hay que tener una copia de la clave y su contraseña en otro lugar. [FIRMA.md](FIRMA.md) dice dónde está esa copia. Si se pierden, no se puede actualizar la app instalada sin desinstalarla.

Huella SHA-256 del certificado, para comprobar un APK:

`ED:12:E2:F0:75:4A:CE:9A:FA:8A:73:27:02:92:BD:ED:B2:AC:A0:0F:17:F2:8F:1B:0F:1C:FA:99:EA:39:62:58`

`versionCode` sube solo en cada compilación. `versionName` se cambia a mano en `android/app/build.gradle` antes de publicar una release.

### Compilar en el computador (opcional)

Necesita Node 24, JDK 21 y el SDK de Android.

```sh
npm ci
npm run android          # copia index.html a la app
cd android && ./gradlew assembleDebug
```

Si cambias `index.html`, vuelve a correr `npm run android` antes de compilar.
