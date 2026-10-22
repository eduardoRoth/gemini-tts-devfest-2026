---
theme: ./theme
title: Texto a voz con Gemini
info: |
  Cómo funciona la API de texto a voz (TTS) de Gemini, explicada en palabras simples.
  DevFest Monterrey 2026 · GDG Monterrey.
author: Eduardo Roth
lang: es
colorSchema: light
routerMode: hash
transition: slide-left
fonts:
  sans: Google Sans Flex
  mono: Google Sans Code
---

<div class="flex gap-2 mb-6">
  <span class="pill">DevFest</span>
  <span class="pill yellow">2026</span>
  <span class="pill blue">GDG Monterrey</span>
</div>

# <span class="brace">{</span> Texto a voz con Gemini <span class="brace">}</span>

Cómo convertir texto en una voz natural con una sola petición HTTP

<div class="mt-10 flex items-center gap-3 text-base opacity-80">
  <span class="pill green">Eduardo Roth</span>
  <span>·</span>
  <span>Angular + Gemini TTS API</span>
</div>

<!--
Bienvenida. Presentarse. Decir que hoy vamos a convertir texto en voz con una API, sin modelos locales ni audio pregrabado.
-->

---
layout: two-cols
class: about
---

<div class="flex flex-wrap gap-2 mb-3">
  <span class="pill">Eduardo Roth</span>
  <span class="pill blue">Sr. Software Engineer · HeroDevs · Monterrey, México</span>
</div>

# I build the web — fast to ship, built to last.

<p class="bio">I'm Eduardo Roth — Google Developer Expert in Angular. Angular, Nx, Ionic, and Capacitor are my daily tools; at HeroDevs I help teams ship new apps and keep long-lived ones running.</p>

<div class="mt-4 flex flex-col gap-2">
  <div class="cred blue"><strong>Google Developer Expert</strong><span>Angular</span></div>
  <div class="cred green"><strong>Nx Certified Expert</strong><span>Monorepo tooling</span></div>
  <div class="cred yellow"><strong>Ionic Developer Expert</strong><span>Cross-platform apps</span></div>
</div>

::right::

<div class="pl-10 flex flex-col h-full justify-center">
  <div class="label">Find me</div>
  <ul class="links">
    <li>
      <span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span>
      <span class="handle">github.com/eduardoRoth</span>
    </li>
    <li>
      <span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg></span>
      <span class="handle">x.com/eduardoRoth</span>
    </li>
    <li>
      <span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></span>
      <span class="handle">linkedin.com/in/eduardoroth</span>
    </li>
    <li>
      <span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg></span>
      <span class="handle">eduardorothhd.medium.com</span>
    </li>
    <li>
      <span class="logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13Zm2 .9V18h16V6.4l-8 5.6-8-5.6ZM5.2 6l6.8 4.76L18.8 6H5.2Z"/></svg></span>
      <span class="handle">hi@eduardoroth.dev</span>
    </li>
  </ul>
</div>

<!--
Presentación rápida: quién soy, con qué trabajo a diario y por qué me interesa Angular + APIs de Google. No más de un minuto.
-->

---
layout: statement
---

# TTS significa *Text‑To‑Speech*: le das texto, te devuelve audio

<!--
Dejar clara la idea en una frase. No hay más magia que esa: texto entra, audio sale.
-->

---

# ¿Por qué Gemini para esto?

<div class="grid grid-cols-2 gap-4 mt-6">
  <div class="card blue">
    <h3>Suena natural</h3>
    <p>Entiende el contexto del texto y lo lee con la intención correcta, no palabra por palabra.</p>
  </div>
  <div class="card yellow">
    <h3>Se controla con palabras</h3>
    <p>Le dices “alegre”, “susurrando”, “como locutor”… y cambia la forma de hablar.</p>
  </div>
  <div class="card green">
    <h3>Más de 130 idiomas</h3>
    <p>Detecta el idioma solo. Español, inglés o una mezcla, sin configurar nada.</p>
  </div>
  <div class="card red">
    <h3>Conversaciones</h3>
    <p>Dos personas hablando en una sola petición, cada una con su propia voz.</p>
  </div>
</div>

<!--
Los cuatro puntos fuertes. El segundo es el que más sorprende en vivo: cambiar el estilo con lenguaje natural.
-->

---

# Cómo funciona, en tres pasos

<div class="flex flex-col gap-5 mt-8">
  <div class="step">
    <div class="num">1</div>
    <div><strong>Escribes el texto</strong> y, si quieres, cómo debe sonar.</div>
  </div>
  <div class="step">
    <div class="num">2</div>
    <div><strong>Lo mandas a la API</strong> con una petición HTTP y tu API key.</div>
  </div>
  <div class="step">
    <div class="num">3</div>
    <div><strong>Recibes el audio</strong> como un archivo WAV en base64, listo para reproducir.</div>
  </div>
</div>

<div class="mt-10 flex items-center justify-center gap-6 text-2xl font-bold">
  <span class="pill">Texto</span>
  <span class="arrow">→</span>
  <span class="pill yellow">Gemini</span>
  <span class="arrow">→</span>
  <span class="pill green">Audio</span>
</div>

<!--
Enfatizar que no hay SDK obligatorio, no hay modelos que descargar. Es una llamada HTTP como cualquier otra.
-->

---

# Los modelos

| Modelo | Para qué sirve |
| --- | --- |
| `gemini-3.8-flash-tts` | El recomendado: más de 130 idiomas, devuelve WAV, soporta streaming |
| `gemini-3.8-flash-lite-tts` | Cuando importa la latencia; más de 100 idiomas |
| `gemini-3.1-flash-tts-preview` | Versión anterior, devuelve PCM sin cabecera |
| `gemini-2.5-pro-preview-tts` | Versión anterior, devuelve PCM sin cabecera |

<div class="mt-6">

> Para empezar, usa **3.8 Flash TTS**. Los demás existen por compatibilidad.

</div>

<!--
No perder tiempo aquí. Mencionar que la diferencia práctica entre nuevos y viejos es el formato de salida.
-->

---
layout: section
---

# La petición

---

# A dónde y con qué

Un solo endpoint y una cabecera con tu key:

```http
POST https://generativelanguage.googleapis.com/v1beta/interactions
x-goog-api-key: TU_API_KEY
Content-Type: application/json
```

<div class="mt-6 grid grid-cols-3 gap-3">
  <div class="card"><h3>Endpoint</h3><p><code>/v1beta/interactions</code>, el mismo para todos los modelos.</p></div>
  <div class="card"><h3>Auth</h3><p>Tu API key de AI Studio en la cabecera <code>x-goog-api-key</code>.</p></div>
  <div class="card"><h3>Formato</h3><p>JSON en la entrada, JSON con audio en base64 en la salida.</p></div>
</div>

<!--
La key se consigue gratis en aistudio.google.com/apikey. Insistir en que nunca va al navegador en producción.
-->

---

# El cuerpo mínimo

```json {all|2|3-8|9|10-12}
{
  "model": "gemini-3.8-flash-tts",
  "input": [{
    "type": "user_input",
    "content": [
      { "type": "text", "text": "¡Hola DevFest Monterrey!" }
    ]
  }],
  "response_format": { "type": "audio" },
  "generation_config": {
    "speech_config": [{ "voice": "Kore" }]
  }
}
```

<div class="mt-4 flex gap-2 text-sm">
  <span class="pill blue">model: qué modelo</span>
  <span class="pill yellow">input: qué decir</span>
  <span class="pill green">response_format: quiero audio</span>
  <span class="pill red">speech_config: con qué voz</span>
</div>

<!--
Recorrer el JSON con los clicks. Cuatro partes, ninguna sorpresa: modelo, texto, "quiero audio" y la voz.
-->

---

# Las voces

Hay **30 voces predefinidas**, cada una con su carácter. Se eligen por nombre:

<div class="mt-4 flex flex-wrap gap-2">
  <span class="pill">Zephyr</span><span class="pill">Puck</span><span class="pill">Charon</span><span class="pill yellow">Kore</span><span class="pill">Fenrir</span><span class="pill">Leda</span><span class="pill">Orus</span><span class="pill">Aoede</span><span class="pill">Callirrhoe</span><span class="pill">Autonoe</span><span class="pill">Enceladus</span><span class="pill">Iapetus</span><span class="pill">Umbriel</span><span class="pill">Algieba</span><span class="pill">Despina</span><span class="pill">Erinome</span><span class="pill">Algenib</span><span class="pill">Rasalgethi</span><span class="pill">Laomedeia</span><span class="pill">Achernar</span><span class="pill">Alnilam</span><span class="pill">Schedar</span><span class="pill">Gacrux</span><span class="pill">Pulcherrima</span><span class="pill">Achird</span><span class="pill">Zubenelgenubi</span><span class="pill">Vindemiatrix</span><span class="pill">Sadachbia</span><span class="pill">Sadaltager</span><span class="pill">Sulafat</span>
</div>

<div class="mt-6 grid grid-cols-2 gap-3">
  <div class="card blue"><h3>La voz es el timbre</h3><p>Quién habla: grave, brillante, suave, juvenil…</p></div>
  <div class="card yellow"><h3>El estilo es la actitud</h3><p>Cómo habla: alegre, cansado, susurrando… Eso va aparte.</p></div>
</div>

<!--
Nombres de estrellas y lunas. En el playground se puede escuchar cada una con un clic.
-->

---

# Controlar cómo suena: `style`

El estilo se adjunta al texto como una anotación, en lenguaje natural:

```json {4-7}
{
  "type": "text",
  "text": "No te muevas. Creo que nos están observando.",
  "annotations": [{
    "type": "speech_metadata",
    "style": "susurrado con urgencia, como si alguien estuviera escuchando"
  }]
}
```

<div class="mt-5 grid grid-cols-3 gap-3">
  <div class="card"><h3>Emoción</h3><p>alegre, triste, nervioso, orgulloso</p></div>
  <div class="card"><h3>Ritmo y volumen</h3><p>lento, acelerado, susurrando, gritando</p></div>
  <div class="card"><h3>Rol</h3><p>locutor de noticias, narrador deportivo, cuentacuentos</p></div>
</div>

<!--
Regla de oro: el texto se lee tal cual. Si pones "(susurrando)" en el texto, lo va a decir en voz alta. Las acotaciones van en style.
-->

---

# Pausas, risas y suspiros: etiquetas inline

Para eventos puntuales, se escriben etiquetas **dentro del texto**:

```text
¡Y el build está en verde! <gasp> Cero errores, <short pause> el público enloquece. <laugh>
```

<div class="mt-5 flex flex-wrap gap-2">
  <span class="pill">&lt;short pause&gt;</span>
  <span class="pill">&lt;long pause&gt;</span>
  <span class="pill">&lt;laugh&gt;</span>
  <span class="pill">&lt;chuckle&gt;</span>
  <span class="pill">&lt;gasp&gt;</span>
  <span class="pill">&lt;sigh&gt;</span>
  <span class="pill">&lt;breath&gt;</span>
  <span class="pill">&lt;clear throat&gt;</span>
</div>

<div class="mt-6">

> Las etiquetas van **en inglés** aunque el texto esté en español. Así funcionan mejor.

</div>

<!--
Diferencia: style es sostenido durante todo el turno; las etiquetas son momentos puntuales.
-->

---

# Dos personas hablando

Una sola petición, cada turno con su `speaker`, y un mapa de quién usa qué voz:

```json {3-4|6-9}
{
  "content": [
    { "type": "text", "text": "¡Bienvenidos al programa!", "annotations": [{ "type": "speech_metadata", "speaker": "Joe", "style": "animado" }] },
    { "type": "text", "text": "Hoy hablamos de texto a voz.", "annotations": [{ "type": "speech_metadata", "speaker": "Ana" }] }
  ],
  "speech_config": {
    "mode": "conversational",
    "speakers": [ { "speaker": "Joe", "voice": "Puck" }, { "speaker": "Ana", "voice": "Kore" } ]
  }
}
```

<div class="mt-4 flex gap-3">
  <span class="pill blue">Hasta 2 hablantes</span>
  <span class="pill yellow">Cada turno puede tener su propio style</span>
  <span class="pill green">Un solo archivo de audio al final</span>
</div>

<!--
Ideal para podcasts generados, diálogos de apps educativas, o para demostrar que la conversación fluye entre voces.
-->

---
layout: section
---

# La respuesta

---

# Qué te devuelve

El audio viene en base64 dentro del JSON. Con los modelos 3.8 ya es un **WAV**:

```json
{
  "steps": [{
    "content": [{
      "type": "audio",
      "mime_type": "audio/wav",
      "data": "UklGRiQAAABXQVZFZm10IBAAAAABAAEAwF0AAIC7AAACABAAZGF0YQ..."
    }]
  }]
}
```

<div class="mt-5 grid grid-cols-3 gap-3">
  <div class="card"><h3>24 kHz</h3><p>Frecuencia de muestreo</p></div>
  <div class="card"><h3>16 bits, mono</h3><p>PCM con signo, little‑endian</p></div>
  <div class="card"><h3>WAV o L16</h3><p>Elegible con <code>response_format.mime_type</code></p></div>
</div>

<!--
Con los modelos viejos llega PCM sin cabecera: hay que ponerle 44 bytes de cabecera WAV antes de reproducirlo. El playground lo hace.
-->

---

# Reproducirlo en el navegador

Tres líneas: decodificar, envolver en un Blob y dárselo a un `<audio>`:

```ts {1-4|6-8|10-12}
const bytes = Uint8Array.from(
  atob(audio.data),
  (c) => c.charCodeAt(0),
);

const blob = new Blob([bytes], { type: 'audio/wav' });
const url = URL.createObjectURL(blob);

const player = new Audio(url);
await player.play();
```

<div class="mt-5">

> En Angular, el mismo código vive en un servicio y el `<audio controls>` del template recibe la URL.

</div>

<!--
No hace falta ninguna librería. El navegador sabe reproducir WAV.
-->

---

# Streaming: escuchar mientras se genera

Añade `"stream": true` y el audio llega en fragmentos:

```json {3}
{
  "model": "gemini-3.8-flash-tts",
  "stream": true,
  "input": [ ... ],
  "response_format": { "type": "audio" }
}
```

<div class="mt-5 grid grid-cols-2 gap-3">
  <div class="card blue"><h3>Qué cambia</h3><p>Recibes eventos <code>step.delta</code> con PCM crudo (L16) en vez de un WAV completo.</p></div>
  <div class="card yellow"><h3>Qué ganas</h3><p>El primer sonido llega mucho antes. Ideal para asistentes y respuestas largas.</p></div>
</div>

<div class="mt-4 text-base opacity-80">
En el navegador se reproduce con la Web Audio API, encolando cada fragmento para que no haya cortes.
</div>

<!--
Mencionar que el playground tiene el interruptor de streaming. Sólo los modelos 3.8 lo soportan.
-->

---

# Dos formas de conversar por voz

<div class="grid grid-cols-2 gap-4 mt-4">
  <div class="card blue">
    <h3>Pipeline con la TTS API</h3>
    <p class="mt-2"><strong>Grabas → texto → voz.</strong> Dos peticiones a <code>/v1beta/interactions</code>: el modelo de texto transcribe y redacta, el modelo TTS lee la respuesta.</p>
    <ul class="mt-2 text-sm">
      <li>Hay texto en medio: se ve, se guarda, se modera</li>
      <li>30 voces, <code>style</code> y etiquetas por respuesta</li>
      <li>Audio completo al soltar el botón; 2 a 4 s hasta oír algo</li>
      <li>Por turnos, sin interrupciones</li>
    </ul>
  </div>
  <div class="card yellow">
    <h3>Live API en tiempo real</h3>
    <p class="mt-2"><strong>Un WebSocket, audio en ambos sentidos.</strong> <code>gemini-3.8-live</code> escucha PCM de 16 kHz mientras hablas y responde con su propia voz en PCM de 24 kHz.</p>
    <ul class="mt-2 text-sm">
      <li>Empieza a procesar antes de que termines</li>
      <li>Voz fija por sesión; la entonación la decide el modelo</li>
      <li>Menos de un segundo hasta el primer audio</li>
      <li>Interrumpible: hablas encima y se calla</li>
    </ul>
  </div>
</div>

<div class="mt-5">

> **Regla rápida:** si necesitas el texto o controlar voz y estilo por respuesta, pipeline. Si lo que importa es la fluidez, Live.

</div>

<!--
Mostrar primero Platiquemos y luego Tiempo real con la misma pregunta. La diferencia de latencia se nota sola.
-->

---

# Cosas que conviene saber

<div class="grid grid-cols-2 gap-4 mt-4">
  <div class="card red">
    <h3>La key va en un servidor</h3>
    <p>En el demo está en el navegador por comodidad. En producción, nunca.</p>
  </div>
  <div class="card yellow">
    <h3>El texto se lee tal cual</h3>
    <p>Las acotaciones van en <code>style</code>, no entre paréntesis en el texto.</p>
  </div>
  <div class="card blue">
    <h3>Idioma automático</h3>
    <p>No hay parámetro de idioma. Escribe en español y habla en español.</p>
  </div>
  <div class="card green">
    <h3>Marca de agua</h3>
    <p>Todo el audio lleva SynthID para identificarlo como generado.</p>
  </div>
</div>

<!--
Si sólo recuerdan dos cosas: la key no va al cliente, y el texto se lee literal.
-->

---
layout: center
class: text-center
---

# Vamos a probarlo

<div class="mt-6 flex justify-center gap-3">
  <span class="pill">Elegir una voz</span>
  <span class="pill yellow">Cambiar el estilo</span>
  <span class="pill blue">Una conversación</span>
  <span class="pill green">Streaming</span>
</div>

<div class="mt-10 text-xl">

<a href="/playground" target="_top" class="pill yellow">Abrir el playground →</a>

</div>

<!--
Cambiar al playground. Orden sugerido: preset Alegre, luego cambiar sólo el style a "susurrando", luego la conversación, y cerrar con streaming.
-->

---
layout: end
---

<div class="flex flex-col items-center gap-4">
  <div class="text-4xl font-bold"><span class="brace">{</span> ¡Gracias! <span class="brace">}</span></div>
  <div class="opacity-80">Eduardo Roth · DevFest Monterrey 2026</div>
  <div class="text-base opacity-60 mt-4">ai.google.dev/gemini-api/docs/speech-generation</div>
</div>

<!--
Preguntas.
-->
