export interface WorkspacePage {
  slug: string;
  title: string;
  description: string;
}

export const workspacePages: WorkspacePage[] = [
  {
    slug: "dashboard",
    title: "Dashboard",
    description: "Panorama do ambiente, filas e ultimas validacoes."
  },
  {
    slug: "channels",
    title: "Channels",
    description: "Cadastro e posicionamento dos quatro canais."
  },
  {
    slug: "topic-radar",
    title: "Topic Radar",
    description: "Radar de temas, ganchos e pautas."
  },
  {
    slug: "script-lab",
    title: "Script Lab",
    description: "Roteiros curtos com versoes PT-BR e EN."
  },
  {
    slug: "tts-lab",
    title: "TTS Lab",
    description: "Benchmark local entre Piper e Kokoro-ONNX."
  },
  {
    slug: "caption-engine",
    title: "Caption Engine",
    description: "Transcricao, timestamps e base de legendas dinamicas."
  },
  {
    slug: "audio-backbone",
    title: "Audio Backbone",
    description: "Catalogo local de trilhas e SFX com licenca e tagging."
  },
  {
    slug: "render-queue",
    title: "Render Queue",
    description: "Fila de composições Remotion e artefatos MP4."
  },
  {
    slug: "codex-console",
    title: "Codex Console",
    description: "Jobs nao interativos com `codex exec --json`."
  },
  {
    slug: "task-bridge",
    title: "Task Bridge",
    description: "Contrato simples para pedido e retorno estruturado."
  },
  {
    slug: "qc",
    title: "QC",
    description: "Checklist de qualidade antes de publicar."
  }
];
