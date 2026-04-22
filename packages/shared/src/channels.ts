export type ChannelLanguage = "pt-BR" | "en";

export interface SeedChannel {
  id: string;
  slug: string;
  language: ChannelLanguage;
  title: string;
  niche: string;
  voiceStyle: string;
}

export interface SeedIdea {
  id: string;
  channelId: string;
  hook: string;
  angle: string;
  status: "seed" | "ready";
}

const seedChannels: SeedChannel[] = [
  {
    id: "channel_pt_historia_bizarra",
    slug: "historia-bizarra-60s",
    language: "pt-BR",
    title: "Historia Bizarra em 60s",
    niche: "historias estranhas e fatos pouco conhecidos",
    voiceStyle: "impactante"
  },
  {
    id: "channel_en_strange_history",
    slug: "strange-history-minute",
    language: "en",
    title: "Strange History Minute",
    niche: "strange history and forgotten events",
    voiceStyle: "dramatic"
  },
  {
    id: "channel_pt_whatif",
    slug: "e-se-isso-acontecesse",
    language: "pt-BR",
    title: "E Se Isso Acontecesse?",
    niche: "cenarios hipoteticos",
    voiceStyle: "curioso"
  },
  {
    id: "channel_en_whatif",
    slug: "what-if-today",
    language: "en",
    title: "What If Today",
    niche: "everyday speculative scenarios",
    voiceStyle: "thought-provoking"
  }
];

const seedIdeas: SeedIdea[] = [
  {
    id: "idea_pt_historia_001",
    channelId: "channel_pt_historia_bizarra",
    hook: "O rei que ficou famoso por uma guerra que durou menos de uma hora.",
    angle: "tempo-recorde e consequencias bizarras",
    status: "ready"
  },
  {
    id: "idea_en_history_001",
    channelId: "channel_en_strange_history",
    hook: "The tiny war that ended before most people finished breakfast.",
    angle: "speed, context, and aftermath",
    status: "ready"
  },
  {
    id: "idea_pt_whatif_001",
    channelId: "channel_pt_whatif",
    hook: "E se a Terra parasse por cinco segundos?",
    angle: "impacto fisico imediato e caos global",
    status: "seed"
  },
  {
    id: "idea_en_whatif_001",
    channelId: "channel_en_whatif",
    hook: "What if the oceans rose by one meter overnight?",
    angle: "cities, infrastructure, and human response",
    status: "seed"
  }
];

export function getSeedChannels(): SeedChannel[] {
  return seedChannels.map((channel) => ({ ...channel }));
}

export function getSeedIdeas(): SeedIdea[] {
  return seedIdeas.map((idea) => ({ ...idea }));
}
