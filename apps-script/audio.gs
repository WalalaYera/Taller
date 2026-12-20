/**
 * Dictado por audio para "Registro del Taller".
 *
 * La página graba un audio y llama a la acción "interpretarAudio" con
 * { audio: <base64>, mime: <tipo>, clientes: [nombres conocidos] }.
 * Esta función se lo manda a Gemini y devuelve los datos para llenar el
 * formulario: { cliente, detalle, horas, materiales: [{material, cantidad, valor}], cobro }.
 * No guarda nada en la planilla: la persona revisa y aprieta Guardar como siempre.
 *
 * La clave NO va en el código. Se guarda en:
 *   Configuración del proyecto → Propiedades del script → GEMINI_API_KEY
 * Opcional: GEMINI_MODELO para cambiar el modelo sin tocar el código.
 */

var GEMINI_MODELO_POR_DEFECTO = 'gemini-3.5-flash-lite';
var AUDIO_MAX_BYTES = 8 * 1024 * 1024; // ~8 MB de audio, de sobra para 90 segundos

function interpretarAudio(datos) {
  datos = datos || {};
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('GEMINI_API_KEY');
  if (!clave) throw new Error('Falta configurar la clave de Gemini en el servidor.');
  var modelo = props.getProperty('GEMINI_MODELO') || GEMINI_MODELO_POR_DEFECTO;

  var b64 = String(datos.audio || '');
  if (!b64) throw new Error('No llegó el audio. Intenta de nuevo.');
  if (b64.length * 0.75 > AUDIO_MAX_BYTES) throw new Error('El audio es muy largo. Graba uno más corto.');

  var clientes = (datos.clientes || []).slice(0, 200).map(String);
  var instrucciones =
    'Eres el asistente de un taller metalmecánico en Chile. Escucha el audio, donde alguien cuenta una jornada de trabajo, ' +
    'y extrae los datos para el registro. Reglas:\n' +
    '- cliente: nombre del cliente. Si se parece a uno de esta lista, usa exactamente el de la lista: ' +
    (clientes.length ? clientes.join('; ') : '(sin clientes aún)') + '.\n' +
    '- detalle: qué se hizo, en una frase corta y clara.\n' +
    '- horas: horas trabajadas como número (media hora = 0.5). 0 si no se dice.\n' +
    '- materiales: cada material usado con su cantidad (texto, ej. "3 barras") y valor TOTAL en pesos chilenos como entero. ' +
    'Una "luca" son 1000 pesos ("15 lucas" = 15000); "mil" = 1000.\n' +
    '- cobro: lo que se cobra por las horas o la mano de obra, en pesos, entero. 0 si no se dice.\n' +
    'No inventes datos: si algo no se dice, deja el texto vacío o el número en 0.';

  var esquema = {
    type: 'OBJECT',
    properties: {
      cliente: { type: 'STRING' },
      detalle: { type: 'STRING' },
      horas: { type: 'NUMBER' },
      materiales: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            material: { type: 'STRING' },
            cantidad: { type: 'STRING' },
            valor: { type: 'INTEGER' }
          },
          required: ['material']
        }
      },
      cobro: { type: 'INTEGER' }
    },
    required: ['cliente', 'detalle', 'horas', 'materiales', 'cobro']
  };

  var cuerpo = {
    contents: [{
      role: 'user',
      parts: [
        { text: instrucciones },
        { inline_data: { mime_type: tipoAudioGemini_(datos.mime), data: b64 } }
      ]
    }],
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
      responseSchema: esquema
    }
  };

  var resp = UrlFetchApp.fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent',
    {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': clave },
      payload: JSON.stringify(cuerpo),
      muteHttpExceptions: true
    }
  );

  var codigo = resp.getResponseCode();
  if (codigo === 429) throw new Error('Se usó mucho el dictado por ahora. Espera un rato o escribe los datos.');
  if (codigo !== 200) {
    console.error('Gemini respondió ' + codigo + ': ' + resp.getContentText().slice(0, 500));
    throw new Error('No se pudo leer el audio (Gemini ' + codigo + '). Intenta de nuevo o escribe los datos.');
  }

  var json = JSON.parse(resp.getContentText());
  var texto = (((json.candidates || [])[0] || {}).content || {}).parts;
  texto = texto && texto[0] && texto[0].text;
  if (!texto) throw new Error('No entendí el audio. Intenta de nuevo hablando más claro.');

  var d = JSON.parse(texto);
  return {
    cliente: String(d.cliente || '').trim(),
    detalle: String(d.detalle || '').trim(),
    horas: Math.max(0, Number(d.horas) || 0),
    materiales: (d.materiales || []).filter(function (m) { return m && m.material; }).map(function (m) {
      return {
        material: String(m.material).trim(),
        cantidad: String(m.cantidad || '').trim(),
        valor: Math.max(0, Math.round(Number(m.valor) || 0))
      };
    }),
    cobro: Math.max(0, Math.round(Number(d.cobro) || 0))
  };
}

/** Quita ";codecs=..." del tipo que entrega el navegador (webm, ogg o mp4). */
function tipoAudioGemini_(mime) {
  var t = String(mime || '').split(';')[0].trim().toLowerCase();
  if (t === 'audio/x-m4a') return 'audio/m4a';
  return t || 'audio/webm';
}

/**
 * Para probar la clave desde el editor: elige "probarClaveGemini" y apreta Ejecutar.
 * La primera vez Google pide permiso para conectarse a un servicio externo.
 */
function probarClaveGemini() {
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('GEMINI_API_KEY');
  if (!clave) throw new Error('Falta GEMINI_API_KEY en Propiedades del script.');
  var modelo = props.getProperty('GEMINI_MODELO') || GEMINI_MODELO_POR_DEFECTO;
  var resp = UrlFetchApp.fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent',
    {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': clave },
      payload: JSON.stringify({ contents: [{ parts: [{ text: 'Responde solo: OK' }] }] }),
      muteHttpExceptions: true
    }
  );
  console.log('Gemini respondió ' + resp.getResponseCode() + ': ' + resp.getContentText().slice(0, 300));
}
