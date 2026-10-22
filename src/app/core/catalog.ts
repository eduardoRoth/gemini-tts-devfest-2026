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

export type VoiceGroupId = 'energetic' | 'warm' | 'soft' | 'clear' | 'firm';

export interface VoiceGroup {
  id: VoiceGroupId;
  label: string;
  description: string;
  useFor: string;
}

/** Groups so a first-time user can pick by intent instead of by star name. */
export const VOICE_GROUPS: VoiceGroup[] = [
  {
    id: 'energetic',
    label: 'Enérgicas y alegres',
    description: 'Ritmo vivo y tono brillante. Transmiten entusiasmo.',
    useFor: 'Anuncios, intros de podcast, narración deportiva, apps para niños.',
  },
  {
    id: 'warm',
    label: 'Cálidas y cercanas',
    description: 'Relajadas, amigables, con un ritmo conversacional.',
    useFor: 'Asistentes, tutoriales, mensajes de bienvenida, audiolibros ligeros.',
  },
  {
    id: 'soft',
    label: 'Suaves e íntimas',
    description: 'Volumen bajo, mucho aire, muy pausadas.',
    useFor: 'Meditación, cuentos para dormir, ASMR, susurros.',
  },
  {
    id: 'clear',
    label: 'Claras e informativas',
    description: 'Dicción precisa y ritmo uniforme, sin dramatismo.',
    useFor: 'Noticias, documentación leída, IVR, e-learning.',
  },
  {
    id: 'firm',
    label: 'Firmes y con autoridad',
    description: 'Graves, seguras, con presencia.',
    useFor: 'Narradores, locución corporativa, avisos importantes, villanos.',
  },
];

export interface Voice {
  name: string;
  group: VoiceGroupId;
  /** Carácter oficial de la voz según la documentación de Gemini. */
  character: string;
  /** Timbre percibido, para distinguir voces del mismo grupo. */
  timbre: 'femenina' | 'masculina';
  /** Qué la diferencia de sus vecinas de grupo. */
  note: string;
}

export const VOICES: Voice[] = [
  // Enérgicas y alegres
  { name: 'Puck', group: 'energetic', character: 'Animada', timbre: 'masculina', note: 'Ágil y juguetona. La clásica voz de host.' },
  { name: 'Fenrir', group: 'energetic', character: 'Excitable', timbre: 'masculina', note: 'La más intensa del grupo. Sube mucho la energía.' },
  { name: 'Laomedeia', group: 'energetic', character: 'Animada', timbre: 'femenina', note: 'Alegre y rápida, con tono medio.' },
  { name: 'Sadachbia', group: 'energetic', character: 'Vivaz', timbre: 'masculina', note: 'Chispeante, algo más grave que Puck.' },
  { name: 'Zephyr', group: 'energetic', character: 'Brillante', timbre: 'femenina', note: 'Luminosa y optimista, sin ser acelerada.' },
  { name: 'Autonoe', group: 'energetic', character: 'Brillante', timbre: 'femenina', note: 'Parecida a Zephyr, algo más aguda y ligera.' },
  { name: 'Leda', group: 'energetic', character: 'Juvenil', timbre: 'femenina', note: 'Suena joven. Ideal para personajes adolescentes.' },

  // Cálidas y cercanas
  { name: 'Sulafat', group: 'warm', character: 'Cálida', timbre: 'femenina', note: 'La más envolvente del grupo. Muy natural en español.' },
  { name: 'Achird', group: 'warm', character: 'Amigable', timbre: 'masculina', note: 'Cercana y servicial. Buena para asistentes.' },
  { name: 'Callirrhoe', group: 'warm', character: 'Relajada', timbre: 'femenina', note: 'Tranquila y sin prisa.' },
  { name: 'Umbriel', group: 'warm', character: 'Relajada', timbre: 'masculina', note: 'Versión masculina y más grave de Callirrhoe.' },
  { name: 'Aoede', group: 'warm', character: 'Fresca', timbre: 'femenina', note: 'Ligera y desenfadada.' },
  { name: 'Vindemiatrix', group: 'warm', character: 'Gentil', timbre: 'femenina', note: 'Dulce y reconfortante. Buena para cuentos.' },
  { name: 'Zubenelgenubi', group: 'warm', character: 'Casual', timbre: 'masculina', note: 'Como un amigo contando algo. Muy informal.' },
  { name: 'Achernar', group: 'warm', character: 'Delicada', timbre: 'femenina', note: 'Suave y aguda, casi tímida.' },

  // Suaves e íntimas
  { name: 'Enceladus', group: 'soft', character: 'Susurrante', timbre: 'masculina', note: 'Mucho aire. La mejor para susurros.' },
  { name: 'Algieba', group: 'soft', character: 'Suave', timbre: 'masculina', note: 'Aterciopelada y grave.' },
  { name: 'Despina', group: 'soft', character: 'Suave', timbre: 'femenina', note: 'Aterciopelada y aguda. Contraparte de Algieba.' },

  // Claras e informativas
  { name: 'Charon', group: 'clear', character: 'Informativa', timbre: 'masculina', note: 'Voz de noticiero. Neutra y confiable.' },
  { name: 'Rasalgethi', group: 'clear', character: 'Informativa', timbre: 'masculina', note: 'Más cálida que Charon, tipo documental.' },
  { name: 'Iapetus', group: 'clear', character: 'Clara', timbre: 'masculina', note: 'Dicción muy limpia, tono medio.' },
  { name: 'Erinome', group: 'clear', character: 'Clara', timbre: 'femenina', note: 'Precisa y neutra. Buena para IVR.' },
  { name: 'Sadaltager', group: 'clear', character: 'Experta', timbre: 'masculina', note: 'Suena a profesor que domina el tema.' },
  { name: 'Schedar', group: 'clear', character: 'Uniforme', timbre: 'masculina', note: 'Ritmo muy parejo, sin altibajos.' },

  // Firmes y con autoridad
  { name: 'Kore', group: 'firm', character: 'Firme', timbre: 'femenina', note: 'Segura y directa. La voz femenina por defecto en los ejemplos de Google.' },
  { name: 'Orus', group: 'firm', character: 'Firme', timbre: 'masculina', note: 'Grave y contundente.' },
  { name: 'Alnilam', group: 'firm', character: 'Firme', timbre: 'masculina', note: 'Parecida a Orus, con algo más de calidez.' },
  { name: 'Pulcherrima', group: 'firm', character: 'Directa', timbre: 'femenina', note: 'Va al grano. Buena para avisos.' },
  { name: 'Gacrux', group: 'firm', character: 'Madura', timbre: 'femenina', note: 'Voz adulta con experiencia. Narradora.' },
  { name: 'Algenib', group: 'firm', character: 'Rasposa', timbre: 'masculina', note: 'Textura áspera. Personajes rudos o misteriosos.' },
];

/** Inline, point-in-time tags the model understands inside the transcript, with what each one does. */
export const EXPRESSIVE_TAGS: { tag: string; hint: string }[] = [
  { tag: '<short pause>', hint: 'Pausa breve, como una coma larga' },
  { tag: '<long pause>', hint: 'Pausa larga, para dar peso a lo que sigue' },
  { tag: '<laugh>', hint: 'Risa abierta' },
  { tag: '<chuckle>', hint: 'Risa contenida, entre dientes' },
  { tag: '<gasp>', hint: 'Sorpresa, toma aire de golpe' },
  { tag: '<sigh>', hint: 'Suspiro de cansancio o alivio' },
  { tag: '<breath>', hint: 'Respiración audible' },
  { tag: '<clear throat>', hint: 'Carraspeo' },
];

/** Ready-made style phrases, one per dimension the model responds to. */
export const STYLE_EXAMPLES: { label: string; style: string }[] = [
  { label: 'Emoción', style: 'alegre y entusiasta' },
  { label: 'Ritmo', style: 'lento y pausado, como si explicara algo difícil' },
  { label: 'Volumen', style: 'susurrando, con urgencia' },
  { label: 'Rol', style: 'presentador de noticias, serio y con autoridad' },
  { label: 'Escena', style: 'narrador de cuento para dormir, suave y tranquilo' },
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
