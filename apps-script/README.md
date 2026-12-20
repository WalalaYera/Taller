# Dictado por audio con Gemini

La página tiene un botón **🎤 Grabar audio** en Registrar. Tu papá cuenta la jornada ("Pedro, cambié el eje del torno, 3 horas, dos discos de corte de 5 lucas, le cobro 40 lucas"), aprieta Detener y el formulario se llena solo. Él revisa y aprieta **Guardar registro** como siempre. El audio no se guarda en ninguna parte.

El archivo `audio.gs` va en el Apps Script de la planilla. La clave nunca va en el código.

## Pasos

1. **Clave de Gemini:** entra a Google AI Studio (aistudio.google.com) con tu cuenta, ve a *Get API key* y crea una clave. Es gratis.
2. **Pegar el código:** abre el Apps Script de la planilla, aprieta **+** → *Script*, llámalo `audio` y pega el contenido de `audio.gs`.
3. **Conectar la acción:** en `Código.gs`, dentro de `const ACCIONES = {`, agrega una coma al final de la línea de `exportarExcel` y debajo esta línea:
   ```js
   interpretarAudio: (k, a) => { usuario_(k); return interpretarAudio(a[0]); }
   ```
   `usuario_(k)` revisa el enlace personal, igual que las otras acciones, para que nadie más gaste tu cuota.
4. **Guardar la clave:** ⚙️ *Configuración del proyecto* → *Propiedades del script* → *Agregar propiedad*: `GEMINI_API_KEY` con tu clave. (Opcional: `GEMINI_MODELO` si quieres otro modelo; por defecto usa `gemini-3.5-flash-lite`.)
5. **Probar la clave:** en el editor elige `probarClaveGemini` y aprieta *Ejecutar*. Acepta el permiso para conectarse a un servicio externo. En el registro debería salir `200` y `OK`.
6. **Publicar sin cambiar la URL:** *Implementar* → *Administrar implementaciones* → ✏️ → *Versión: Nueva versión* → *Implementar*. Si creas una implementación nueva, la URL cambia y hay que actualizarla en `index.html`.
7. **Publicar la página:** junta esta rama con `main` y prueba en el celular: Grabar audio → permitir micrófono → hablar → Detener → revisar → Guardar.

## Notas

- El micrófono solo funciona con `https` (GitHub Pages sirve).
- Graba máximo 90 segundos por audio.
- En el plan gratis, Google puede usar lo que le mandas para mejorar sus productos. Los audios llevan nombres de clientes y precios; si eso te importa, activa la facturación en AI Studio.
- No está probado con Gemini real todavía: si sale un error del tipo de audio, revisa el registro de ejecuciones del Apps Script.

---

# Asistente de consultas (burbuja 💬)

Abajo a la derecha de la página aparece una burbuja 💬. Al tocarla se abre un chat donde se pregunta por escrito o con el 🎤, por ejemplo "¿Cuánto facturé este mes?" o "¿Qué trabajos tengo abiertos?". Gemini responde leyendo la planilla. **Solo lee: no registra, no cambia ni borra nada.** El botón "Grabar audio" de Registrar sigue igual.

Cada persona ve el detalle de sus propios registros y solo los totales del resto del taller, igual que en la app.

## Pasos (usa la misma clave y el mismo modelo de `audio.gs`)

1. **Pegar el código:** en el Apps Script, **+** → *Secuencia de comandos*, llámalo `consultas` y pega el contenido de `consultas.gs`. Necesita que `audio` siga en el proyecto.
2. **Conectar la acción:** en `Código.gs`, dentro de `const ACCIONES = {`, agrega una coma al final de la última línea (la de `interpretarAudio`) y debajo:
   ```js
   consultarAsistente: (k, a) => consultarAsistente(k, a[0])
   ```
   `consultarAsistente` llama a `iniciar(k)`, que revisa el enlace personal.
3. **Publicar el servidor:** guarda y ve a *Implementar* → *Administrar implementaciones* → ✏️ → *Versión: Nueva versión* → *Implementar*.
4. **Publicar la página:** junta este PR con `main`.
5. **Probar:** abre tu enlace de Prueba, toca 💬 y pregunta algo que sepas la respuesta, como el total de un día.

## Notas

- Cada pregunta manda a Gemini tus registros (hasta los 3.000 más recientes) y los totales del taller. En el plan gratis, Google puede usar eso para mejorar sus productos.
- Las sumas las hace Gemini: conviene comparar algunas respuestas con la pestaña Taller o el Excel antes de confiar a ciegas.
