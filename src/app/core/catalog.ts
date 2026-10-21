/** Static catalog: models, voices, style presets and expressive tags for the demo. */

export interface TtsModel {
  id: string;
  label: string;
  note: string;
}

export const TTS_MODELS: TtsModel[] = [
  { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS', note: '130+ languages, WAV output, streaming' },
  { id: 'gemini-3.8-flash-lite-tts', label: 'Gemini 3.8 Flash-Lite TTS', note: '100+ languages, lowest latency' },
  { id: 'gemini-3.1-flash-tts-preview', label: 'Gemini 3.1 Flash TTS (preview)', note: 'Raw PCM output' },
  { id: 'gemini-2.5-pro-preview-tts', label: 'Gemini 2.5 Pro TTS (preview)', note: 'Raw PCM output' },
];

export interface Voice {
  name: string;
  character: string;
}

export const VOICES: Voice[] = [
  { name: 'Zephyr', character: 'Bright' },
  { name: 'Puck', character: 'Upbeat' },
  { name: 'Charon', character: 'Informative' },
  { name: 'Kore', character: 'Firm' },
  { name: 'Fenrir', character: 'Excitable' },
  { name: 'Leda', character: 'Youthful' },
  { name: 'Orus', character: 'Firm' },
  { name: 'Aoede', character: 'Breezy' },
  { name: 'Callirrhoe', character: 'Easy-going' },
  { name: 'Autonoe', character: 'Bright' },
  { name: 'Enceladus', character: 'Breathy' },
  { name: 'Iapetus', character: 'Clear' },
  { name: 'Umbriel', character: 'Easy-going' },
  { name: 'Algieba', character: 'Smooth' },
  { name: 'Despina', character: 'Smooth' },
  { name: 'Erinome', character: 'Clear' },
  { name: 'Algenib', character: 'Gravelly' },
  { name: 'Rasalgethi', character: 'Informative' },
  { name: 'Laomedeia', character: 'Upbeat' },
  { name: 'Achernar', character: 'Soft' },
  { name: 'Alnilam', character: 'Firm' },
  { name: 'Schedar', character: 'Even' },
  { name: 'Gacrux', character: 'Mature' },
  { name: 'Pulcherrima', character: 'Forward' },
  { name: 'Achird', character: 'Friendly' },
  { name: 'Zubenelgenubi', character: 'Casual' },
  { name: 'Vindemiatrix', character: 'Gentle' },
  { name: 'Sadachbia', character: 'Lively' },
  { name: 'Sadaltager', character: 'Knowledgeable' },
  { name: 'Sulafat', character: 'Warm' },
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
    label: 'Cheerful',
    style: 'cheerful and friendly',
    text: 'Have a wonderful day! <laugh> I mean it, go enjoy the sunshine.',
    voice: 'Puck',
  },
  {
    label: 'Whisper',
    style: 'whispered urgently, as if someone is listening',
    text: 'Don\'t move. <short pause> I think the demo gods are watching us.',
    voice: 'Enceladus',
  },
  {
    label: 'News anchor',
    style: 'calm, authoritative broadcast news delivery',
    text: 'Good evening. Tonight, developers around the world gathered for DevFest, and the keynote demo worked on the first try.',
    voice: 'Charon',
  },
  {
    label: 'Sports commentator',
    style: 'extremely excited, fast-paced sports commentary',
    text: 'And the build is green! <gasp> Zero errors, zero warnings, the crowd goes wild!',
    voice: 'Fenrir',
  },
  {
    label: 'Bedtime story',
    style: 'soft, slow, soothing storyteller',
    text: 'Once upon a time, in a land of clean code, <short pause> there lived a tiny function that did only one thing.',
    voice: 'Vindemiatrix',
  },
  {
    label: 'Español',
    style: 'entusiasta y cálido',
    text: '¡Hola a todos! Bienvenidos a DevFest. <short pause> Hoy vamos a convertir texto en voz con Gemini.',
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
    label: 'Podcast intro',
    speakers: [
      { name: 'Joe', voice: 'Puck' },
      { name: 'Jane', voice: 'Kore' },
    ],
    turns: [
      { speaker: 'Joe', text: 'Welcome back to the show! <chuckle> Today we are talking about text to speech.', style: 'upbeat podcast host' },
      { speaker: 'Jane', text: 'And not just any text to speech. <short pause> We are generating this very conversation with Gemini.', style: 'playful, slightly conspiratorial' },
      { speaker: 'Joe', text: 'Wait, so we are not real?', style: 'confused, mock shocked' },
      { speaker: 'Jane', text: '<laugh> Let\'s not go there. Back to the demo.', style: 'amused' },
    ],
  },
  {
    label: 'Code review',
    speakers: [
      { name: 'Senior', voice: 'Gacrux' },
      { name: 'Junior', voice: 'Leda' },
    ],
    turns: [
      { speaker: 'Junior', text: 'I pushed the fix! It only took me, like, four hundred lines.', style: 'proud and energetic' },
      { speaker: 'Senior', text: '<sigh> Four hundred lines, for a null check?', style: 'tired but kind' },
      { speaker: 'Junior', text: 'There may have been some refactoring. <short pause> And a new framework.', style: 'sheepish' },
      { speaker: 'Senior', text: '<chuckle> Alright. Let\'s look at it together.', style: 'warm, mentoring' },
    ],
  },
];
