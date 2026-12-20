/**
 * Asistente de consultas para "Registro del Taller" (solo lectura).
 *
 * La burbuja 💬 de la página llama a la acción "consultarAsistente" con
 * { pregunta: <texto> } o { audio: <base64>, mime: <tipo> }, más el historial corto del chat.
 * Esta función lee la planilla con los mismos permisos que la app (cada persona ve el
 * detalle de sus propios registros y solo los totales del taller), se lo pasa a Gemini
 * junto con la pregunta y devuelve { pregunta, respuesta }.
 * No escribe nada en la planilla.
 *
 * Necesita que audio.gs esté en el mismo proyecto: usa su clave (GEMINI_API_KEY),
 * su modelo por defecto y su función tipoAudioGemini_.
 */

var ASIS_MAX_REGISTROS = 3000;

function consultarAsistente(k, datos) {
  datos = datos || {};
  var estado = iniciar(k);            // valida el enlace personal y trae los datos visibles para esa persona
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('GEMINI_API_KEY');
  if (!clave) throw new Error('Falta configurar la clave de Gemini en el servidor.');
  var modelo = props.getProperty('GEMINI_MODELO') || GEMINI_MODELO_POR_DEFECTO;

  var pregunta = String(datos.pregunta || '').trim().slice(0, 1000);
  var b64 = String(datos.audio || '');
  if (!pregunta && !b64) throw new Error('No llegó ninguna pregunta.');
  if (b64 && b64.length * 0.75 > 8 * 1024 * 1024) throw new Error('El audio es muy largo. Graba uno más corto.');

  var tz = (typeof tz_ === 'function') ? tz_() : Session.getScriptTimeZone();
  var hoy = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var hoyDia = dias[Number(Utilities.formatDate(new Date(), tz, 'u')) % 7];

  var estados = {};
  (estado.trabajos || []).forEach(function (t) { estados[t.id] = t.estado; });

  var regs = (estado.registros || []).slice()
    .sort(function (a, b) { return (b.fecha + b.hora).localeCompare(a.fecha + a.hora); })
    .slice(0, ASIS_MAX_REGISTROS);
  var tablaRegs = ['fecha|jornada|cliente|detalle|materiales|valor_materiales|horas|cobro_horas|total|estado_trabajo']
    .concat(regs.map(function (r) {
      var mats = (r.materiales || []).map(function (m) {
        return (m.cantidad ? m.cantidad + ' ' : '') + m.material + (m.valor ? ' $' + m.valor : '');
      }).join('; ');
      return [r.fecha, r.jornada, limpio_(r.cliente), limpio_(r.detalle), limpio_(mats),
        r.valorMateriales, r.horas, r.cobroHoras, r.total, estados[r.trabajoId] || ''].join('|');
    })).join('\n');

  var tablaTaller = ['fecha|jornada|persona|total|materiales|cobro_horas|horas']
    .concat((estado.resumen || []).slice(-ASIS_MAX_REGISTROS).map(function (x) {
      return [x.f, x.j, limpio_(x.u), x.t, x.m, x.c, x.h].join('|');
    })).join('\n');

  var historial = (datos.historial || []).slice(-8).map(function (m) {
    return (m && m.de === 'yo' ? 'Usuario: ' : 'Asistente: ') + String((m && m.t) || '').slice(0, 500);
  }).join('\n');

  var instrucciones =
    'Eres el asistente de consultas de "Registro del Taller", la app de un taller metalmecánico en Chile. ' +
    'Hablas con ' + estado.usuario + '. Hoy es ' + hoyDia + ' ' + hoy + '.\n' +
    'Reglas:\n' +
    '- Responde SOLO con los datos de abajo. Si los datos no alcanzan para responder, dilo.\n' +
    '- Responde en español de Chile, corto y claro, en 1 a 4 frases. Montos en pesos con punto de miles (ej. $45.000).\n' +
    '- Haz las sumas con cuidado y di qué período usaste (ej. "en diciembre").\n' +
    '- Solo puedes leer. Si te piden registrar, cambiar o borrar algo, explica que eso se hace en la pestaña Registrar o en Historial.\n' +
    '- El detalle (clientes, trabajos) es solo de ' + estado.usuario + '. De las otras personas del taller solo hay totales; no inventes detalles de ellas.\n' +
    '- En "pregunta" escribe la pregunta tal como la entendiste (si vino en audio, transcríbela).\n\n' +
    'REGISTROS DE ' + estado.usuario.toUpperCase() + ' (más recientes primero):\n' + tablaRegs + '\n\n' +
    'TOTALES DE TODO EL TALLER:\n' + tablaTaller + '\n\n' +
    (historial ? 'CONVERSACIÓN ANTERIOR:\n' + historial + '\n\n' : '') +
    (pregunta ? 'PREGUNTA: ' + pregunta : 'La pregunta viene en el audio adjunto.');

  var partes = [{ text: instrucciones }];
  if (b64) partes.push({ inline_data: { mime_type: tipoAudioGemini_(datos.mime), data: b64 } });

  var cuerpo = {
    contents: [{ role: 'user', parts: partes }],
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: { pregunta: { type: 'STRING' }, respuesta: { type: 'STRING' } },
        required: ['pregunta', 'respuesta']
      }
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
  if (codigo === 429) throw new Error('Se usó mucho el asistente por ahora. Espera un rato.');
  if (codigo !== 200) {
    console.error('Gemini respondió ' + codigo + ': ' + resp.getContentText().slice(0, 500));
    throw new Error('El asistente no pudo responder (Gemini ' + codigo + '). Intenta de nuevo.');
  }

  var json = JSON.parse(resp.getContentText());
  var parts = ((((json.candidates || [])[0] || {}).content || {}).parts) || [];
  var texto = parts.filter(function (p) { return p.text && !p.thought; }).map(function (p) { return p.text; }).join('');
  if (!texto) throw new Error('El asistente no entendió la pregunta. Intenta de nuevo.');

  var d = JSON.parse(texto);
  return {
    pregunta: String(d.pregunta || pregunta || '').trim(),
    respuesta: String(d.respuesta || '').trim()
  };
}

/** Quita saltos de línea y "|" para que la tabla no se desordene. */
function limpio_(s) {
  return String(s == null ? '' : s).replace(/[\r\n|]+/g, ' ').trim();
}
