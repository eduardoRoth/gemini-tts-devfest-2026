/** Static catalog: models, voices, style presets and expressive tags for the demo. */

export interface TtsModel {
  id: string;
  label: string;
  note: string;
}

export const TTS_MODELS: TtsModel[] = [
  { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS', note: 'Más de 130 idiomas, salida WAV, streaming' },
  { id: 'gemini-3.8-flash-lite-tts', label: 'Gemini 3.8 Flash-Lite TTS', note: 'Más de 100 idiomas, la menor latencia' },
  { id: 'gemini-3.1-flash-tts-preview', label: 'Gemini 3.1 Flash TTS (vista previa)', note: 'Salida PCM sin cabecera' },
  { id: 'gemini-2.5-pro-preview-tts', label: 'Gemini 2.5 Pro TTS (vista previa)', note: 'Salida PCM sin cabecera' },
];

export interface Voice {
  name: string;
  character: string;
}

export const VOICES: Voice[] = [
  { name: 'Zephyr', character: 'Brillante' },
  { name: 'Puck', character: 'Animada' },
  { name: 'Charon', character: 'Informativa' },
  { name: 'Kore', character: 'Firme' },
  { name: 'Fenrir', character: 'Excitable' },
  { name: 'Leda', character: 'Juvenil' },
  { name: 'Orus', character: 'Firme' },
  { name: 'Aoede', character: 'Fresca' },
  { name: 'Callirrhoe', character: 'Relajada' },
  { name: 'Autonoe', character: 'Brillante' },
  { name: 'Enceladus', character: 'Susurrante' },
  { name: 'Iapetus', character: 'Clara' },
  { name: 'Umbriel', character: 'Relajada' },
  { name: 'Algieba', character: 'Suave' },
  { name: 'Despina', character: 'Suave' },
  { name: 'Erinome', character: 'Clara' },
  { name: 'Algenib', character: 'Rasposa' },
  { name: 'Rasalgethi', character: 'Informativa' },
  { name: 'Laomedeia', character: 'Animada' },
  { name: 'Achernar', character: 'Delicada' },
  { name: 'Alnilam', character: 'Firme' },
  { name: 'Schedar', character: 'Uniforme' },
  { name: 'Gacrux', character: 'Madura' },
  { name: 'Pulcherrima', character: 'Directa' },
  { name: 'Achird', character: 'Amigable' },
  { name: 'Zubenelgenubi', character: 'Casual' },
  { name: 'Vindemiatrix', character: 'Gentil' },
  { name: 'Sadachbia', character: 'Vivaz' },
  { name: 'Sadaltager', character: 'Experta' },
  { name: 'Sulafat', character: 'Cálida' },
];

/** Inline, point-in-time tags the model understands inside the transcript. */
export const EXPRESSIVE_TAGS = [
  '<short pause>',
  '<long pause>',
  '<laugh>',
  '<chuckle>',
  '<gasp>',
  '<sigh>',
  '<breath>',
  '<clear throat>',
];

export interface StylePreset {
  label: string;
  style: string;
  text: string;
  voice: string;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    label: 'Alegre',
    style: 'alegre y amigable',
    text: '¡Que tengas un día maravilloso! <laugh> Lo digo en serio, sal a disfrutar del sol.',
    voice: 'Puck',
  },
  {
    label: 'Susurro',
    style: 'susurrado con urgencia, como si alguien estuviera escuchando',
    text: 'No te muevas. <short pause> Creo que los dioses del demo nos están observando.',
    voice: 'Enceladus',
  },
  {
    label: 'Noticiero',
    style: 'tono de presentador de noticias, sereno y con autoridad',
    text: 'Buenas noches. Esta noche, desarrolladores de todo el mundo se reunieron en DevFest, y el demo de la keynote funcionó a la primera.',
    voice: 'Charon',
  },
  {
    label: 'Narrador deportivo',
    style: 'narración deportiva extremadamente emocionada y acelerada',
    text: '¡Y el build está en verde! <gasp> ¡Cero errores, cero advertencias, el público enloquece!',
    voice: 'Fenrir',
  },
  {
    label: 'Cuento para dormir',
    style: 'cuentacuentos suave, lento y relajante',
    text: 'Había una vez, en una tierra de código limpio, <short pause> una pequeña función que hacía una sola cosa.',
    voice: 'Vindemiatrix',
  },
  {
    label: 'English',
    style: 'enthusiastic and warm',
    text: 'Hello everyone! Welcome to DevFest. <short pause> Today we are turning text into speech with Gemini.',
    voice: 'Sulafat',
  },
];

export interface ConversationPreset {
  label: string;
  speakers: [{ name: string; voice: string }, { name: string; voice: string }];
  turns: { speaker: string; text: string; style: string }[];
}

export const CONVERSATION_PRESETS: ConversationPreset[] = [
  {
    label: 'Intro de podcast',
    speakers: [
      { name: 'Joe', voice: 'Puck' },
      { name: 'Ana', voice: 'Kore' },
    ],
    turns: [
      { speaker: 'Joe', text: '¡Bienvenidos de nuevo al programa! <chuckle> Hoy hablamos de texto a voz.', style: 'conductor de podcast animado' },
      { speaker: 'Ana', text: 'Y no cualquier texto a voz. <short pause> Esta conversación la está generando Gemini.', style: 'juguetona, un poco conspiradora' },
      { speaker: 'Joe', text: 'Espera, ¿entonces no somos reales?', style: 'confundido, fingiendo asombro' },
      { speaker: 'Ana', text: '<laugh> Mejor no vayamos por ahí. Volvamos al demo.', style: 'divertida' },
    ],
  },
  {
    label: 'Code review',
    speakers: [
      { name: 'Senior', voice: 'Gacrux' },
      { name: 'Junior', voice: 'Leda' },
    ],
    turns: [
      { speaker: 'Junior', text: '¡Ya subí el fix! Solo me tomó, como, cuatrocientas líneas.', style: 'orgulloso y lleno de energía' },
      { speaker: 'Senior', text: '<sigh> ¿Cuatrocientas líneas, para un null check?', style: 'cansado pero amable' },
      { speaker: 'Junior', text: 'Puede que haya refactorizado un poco. <short pause> Y agregado un framework nuevo.', style: 'apenado' },
      { speaker: 'Senior', text: '<chuckle> Está bien. Vamos a verlo juntos.', style: 'cálido, de mentor' },
    ],
  },
];
