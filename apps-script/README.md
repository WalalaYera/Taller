# Dictado por audio con Gemini

La página tiene un botón **🎤 Grabar audio** en Registrar. Tu papá cuenta la jornada ("Pedro, cambié el eje del torno, 3 horas, dos discos de corte de 5 lucas, le cobro 40 lucas"), aprieta Detener y el formulario se llena solo. Él revisa y aprieta **Guardar registro** como siempre. El audio no se guarda en ninguna parte.

El archivo `audio.gs` va en el Apps Script de la planilla. La clave nunca va en el código.

## Pasos

1. **Clave de Gemini:** entra a Google AI Studio (aistudio.google.com) con tu cuenta, ve a *Get API key* y crea una clave. Es gratis.
2. **Pegar el código:** abre el Apps Script de la planilla, aprieta **+** → *Script*, llámalo `audio` y pega el contenido de `audio.gs`.
3. **Conectar la acción:** en tu `doPost`, donde se revisa `accion` (junto a `guardarRegistro`) y después de validar el enlace `k`, agrega:
   ```js
   case 'interpretarAudio': data = interpretarAudio(args[0]); break;
   ```
   Ajusta los nombres (`data`, `args`) a como los tengas tú. Lo importante es que pase por la misma validación del enlace que las otras acciones, para que nadie más gaste tu cuota.
4. **Guardar la clave:** ⚙️ *Configuración del proyecto* → *Propiedades del script* → *Agregar propiedad*: `GEMINI_API_KEY` con tu clave. (Opcional: `GEMINI_MODELO` si quieres otro modelo; por defecto usa `gemini-2.5-flash`.)
5. **Probar la clave:** en el editor elige `probarClaveGemini` y aprieta *Ejecutar*. Acepta el permiso para conectarse a un servicio externo. En el registro debería salir `200` y `OK`.
6. **Publicar sin cambiar la URL:** *Implementar* → *Administrar implementaciones* → ✏️ → *Versión: Nueva versión* → *Implementar*. Si creas una implementación nueva, la URL cambia y hay que actualizarla en `index.html`.
7. **Publicar la página:** junta esta rama con `main` y prueba en el celular: Grabar audio → permitir micrófono → hablar → Detener → revisar → Guardar.

## Notas

- El micrófono solo funciona con `https` (GitHub Pages sirve).
- Graba máximo 90 segundos por audio.
- En el plan gratis, Google puede usar lo que le mandas para mejorar sus productos. Los audios llevan nombres de clientes y precios; si eso te importa, activa la facturación en AI Studio.
- No está probado con Gemini real todavía: si sale un error del tipo de audio, revisa el registro de ejecuciones del Apps Script.
