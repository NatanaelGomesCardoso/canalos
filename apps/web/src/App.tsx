import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { StoryboardStudioPage } from "./storyboard-ui.js";

type HealthPayload = {
  channelsCount: number;
  databasePath: string;
  ffmpegBinary: string;
  status: string;
};

type Channel = {
  language: string;
  slug: string;
  title: string;
};

type TtsEngine = {
  available: boolean;
  id: string;
  languages: string[];
  modelPaths: string[];
};

type TtsRun = {
  completedAt?: string | null;
  durationMs?: number | null;
  engine: string;
  errorSummary?: string | null;
  id: string;
  language: string;
  logPath?: string | null;
  outputPath?: string | null;
  scenario: string;
  status: string;
  summary?: string | null;
  type?: string | null;
};

type AudioEntry = {
  attribution: string | null;
  durationSeconds: number | null;
  extension: string;
  id: string;
  kind: "music" | "sfx";
  license: string;
  originalPath: string;
  originUrl: string | null;
  platformSafety: {
    instagram: boolean;
    tiktok: boolean;
    youtube: boolean;
  };
  slug: string;
  sourceName: string;
  tags: string[];
  title: string;
};

type RenderJob = {
  compositionId: string;
  errorSummary?: string | null;
  id: string;
  logPath?: string | null;
  outputPath?: string | null;
  payloadPath?: string | null;
  status: string;
  summary?: string | null;
};

type CodexJob = {
  cwd: string;
  errorSummary?: string | null;
  id: string;
  lastMessagePath?: string | null;
  logPath: string;
  outputPath?: string | null;
  prompt: string;
  status: string;
  stderrPath?: string | null;
  summary?: string | null;
  type?: string | null;
};

type StoryboardSummary = {
  id: string;
  language: string;
  slug: string;
  status: string;
  targetDurationMs: number;
  targetPlatform: string;
  templateKey: string;
  title: string;
  visualStyleKey: string;
};

type StoryboardScene = {
  assetCandidates: string[];
  assetRiskScore: number;
  beatLabel: string;
  cameraDirection: string;
  contrastScore: number;
  durationMs: number;
  id: string;
  motionDirection: string;
  musicTags: string[];
  narrationText: string;
  objective: string;
  onScreenText: string;
  orderIndex: number;
  productionEffortScore: number;
  renderNotes: string;
  sceneTitle: string;
  sfxTags: string[];
  templateType: string;
  visualDescription: string;
};

type StoryboardDetail = {
  latestAuthenticityReport: {
    issues: Array<{ code: string; message: string; severity: string }>;
    publishBlock: boolean;
    riskLevel: string;
    riskScore: number;
    suggestions: string[];
  } | null;
  scenes: StoryboardScene[];
  storyboard: StoryboardSummary & {
    authenticitySnapshot?: Record<string, unknown> | null;
    channelDnaSnapshot?: Record<string, unknown> | null;
  };
};

type SceneTemplate = {
  category: string;
  defaultsJson: Record<string, unknown>;
  description: string;
  id: string;
  key: string;
  name: string;
};

type PromptLibraryEntry = {
  category: string;
  id: string;
  key: string;
  language: string;
  outputFormatHint: string;
  promptTemplate: string;
  providerHint: string;
  tags: string[];
  title: string;
  variablesSchema: {
    properties: Record<string, Record<string, unknown>>;
    required: string[];
    type: "object";
  };
};

type KnowledgeSection = {
  content?: string;
  excerpt?: string;
  path: string;
  slug: string;
  title: string;
};

type ActionState = {
  error: string | null;
  loading: boolean;
};

const apiBase = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:4311";
const defaultActionState: ActionState = { error: null, loading: false };

const pages = [
  { path: "/", title: "Dashboard", slug: "dashboard", description: "Panorama do ambiente local." },
  { path: "/tts-lab", title: "TTS Lab", slug: "tts-lab", description: "Benchmark e sintese local." },
  {
    path: "/audio-backbone",
    title: "Audio Backbone",
    slug: "audio-backbone",
    description: "Biblioteca local de trilhas e SFX."
  },
  {
    path: "/codex-console",
    title: "Codex Console",
    slug: "codex-console",
    description: "Jobs Codex locais com logs auditaveis."
  },
  {
    path: "/render-queue",
    title: "Render Queue",
    slug: "render-queue",
    description: "Render de teste e historico de MP4s."
  },
  {
    path: "/storyboard-studio",
    title: "Storyboard Studio",
    slug: "storyboard-studio",
    description: "Planejamento operacional por cena."
  },
  {
    path: "/prompt-library",
    title: "Prompt Library",
    slug: "prompt-library",
    description: "Biblioteca local de prompts operacionais."
  },
  {
    path: "/knowledge-system",
    title: "Knowledge System",
    slug: "knowledge-system",
    description: "Documentacao viva dentro do app."
  }
];

async function apiJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    headers: {
      "content-type": "application/json",
      ...(options?.headers ?? {})
    },
    ...options
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

function useResource<T>(path: string, fallback: T) {
  const fallbackRef = useRef(fallback);
  const [data, setData] = useState<T>(fallback);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setError(null);
      setData(await apiJson<T>(path));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
      setData(fallbackRef.current);
    }
  }, [path]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, reload };
}

function useAction() {
  const [state, setState] = useState<ActionState>(defaultActionState);

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    setState({ error: null, loading: true });
    try {
      const result = await action();
      setState(defaultActionState);
      return result;
    } catch (error) {
      setState({ error: error instanceof Error ? error.message : String(error), loading: false });
      return null;
    }
  }, []);

  return { run, state };
}

function PageHeader(props: { description: string; title: string }) {
  const { data } = useResource<{ channels: Channel[] }>("/channels", { channels: [] });
  const health = useResource<HealthPayload | null>("/health", null);

  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">CanalOS MVP</p>
        <h1>{props.title}</h1>
        <p>{props.description}</p>
      </div>
      <div className="status-card">
        <strong>{health.data?.status ?? "offline"}</strong>
        <span>{data.channels.length || health.data?.channelsCount || 0} canais</span>
        <span>API {apiBase}</span>
      </div>
    </header>
  );
}

function StatusLine(props: { error?: string | null; state?: ActionState }) {
  if (props.state?.loading) {
    return <p className="status-line">executando...</p>;
  }

  const error = props.error ?? props.state?.error;
  if (error) {
    return <p className="status-line error">{error}</p>;
  }

  return null;
}

function PathValue(props: { value?: string | null }) {
  return <code>{props.value || "sem arquivo"}</code>;
}

function Dashboard() {
  const health = useResource<HealthPayload | null>("/health", null);
  const channels = useResource<{ channels: Channel[] }>("/channels", { channels: [] });

  return (
    <section className="page-shell">
      <PageHeader title="Dashboard" description="Panorama operacional do ambiente local." />
      <div className="grid">
        <article className="panel">
          <h2>Ambiente</h2>
          <dl className="kv-list">
            <dt>Banco</dt>
            <dd>{health.data?.databasePath ?? "aguardando backend"}</dd>
            <dt>FFmpeg</dt>
            <dd>{health.data?.ffmpegBinary ?? "aguardando backend"}</dd>
            <dt>Portas</dt>
            <dd>backend 4311, frontend 4178</dd>
          </dl>
          <StatusLine error={health.error} />
        </article>
        <article className="panel">
          <h2>Canais</h2>
          <ul className="compact-list">
            {channels.data.channels.map((channel) => (
              <li key={channel.slug}>
                <strong>{channel.title}</strong>
                <span>{channel.language}</span>
              </li>
            ))}
          </ul>
          <StatusLine error={channels.error} />
        </article>
      </div>
    </section>
  );
}

function TtsLab() {
  const engines = useResource<{ engines: TtsEngine[] }>("/tts/engines", { engines: [] });
  const runs = useResource<{ runs: TtsRun[] }>("/tts/runs", { runs: [] });
  const action = useAction();
  const [lastResult, setLastResult] = useState<unknown>(null);
  const [engine, setEngine] = useState<"kokoro" | "piper">("piper");
  const [language, setLanguage] = useState<"en" | "pt-BR">("pt-BR");
  const [text, setText] = useState("CanalOS gerou esta narracao localmente, sem API paga.");

  const benchmark = async () => {
    const result = await action.run(() => apiJson<unknown>("/tts/benchmark", { method: "POST" }));
    if (result) {
      setLastResult(result);
      await runs.reload();
    }
  };

  const synthesize = async () => {
    const result = await action.run(() =>
      apiJson<unknown>("/tts/synthesize", {
        body: JSON.stringify({ engine, language, text }),
        method: "POST"
      })
    );
    if (result) {
      setLastResult(result);
      await runs.reload();
    }
  };

  return (
    <section className="page-shell">
      <PageHeader title="TTS Lab" description="Engines locais, benchmark e arquivos WAV gerados." />
      <div className="grid wide-left">
        <article className="panel">
          <h2>Engines</h2>
          <ul className="compact-list">
            {engines.data.engines.map((item) => (
              <li key={item.id}>
                <strong>{item.id}</strong>
                <span className={item.available ? "ok" : "warn"}>
                  {item.available ? "disponivel" : "modelo ausente"} · {item.languages.join(", ")}
                </span>
              </li>
            ))}
          </ul>
          <StatusLine error={engines.error} />
        </article>
        <article className="panel">
          <h2>Executar</h2>
          <div className="form-grid">
            <label>
              Engine
              <select value={engine} onChange={(event) => setEngine(event.target.value as "kokoro" | "piper")}>
                <option value="piper">piper</option>
                <option value="kokoro">kokoro</option>
              </select>
            </label>
            <label>
              Idioma
              <select value={language} onChange={(event) => setLanguage(event.target.value as "en" | "pt-BR")}>
                <option value="pt-BR">pt-BR</option>
                <option value="en">en</option>
              </select>
            </label>
            <label className="full">
              Texto
              <textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} />
            </label>
          </div>
          <div className="button-row">
            <button disabled={action.state.loading} onClick={synthesize}>Sintetizar</button>
            <button disabled={action.state.loading} onClick={benchmark}>Benchmark</button>
          </div>
          <StatusLine state={action.state} />
        </article>
      </div>
      <article className="panel">
        <h2>Historico TTS</h2>
        <DataTable
          columns={["id", "tipo", "status", "engine", "cenario", "saida", "log"]}
          rows={runs.data.runs.slice(0, 12).map((run) => [
            run.id,
            run.type ?? "tts",
            run.status,
            run.engine,
            run.scenario,
            <PathValue key="out" value={run.outputPath} />,
            <PathValue key="log" value={run.logPath} />
          ])}
        />
        <StatusLine error={runs.error} />
      </article>
      <JsonPanel title="Ultimo resultado" value={lastResult} />
    </section>
  );
}

function AudioBackbone() {
  const library = useResource<{ entries: AudioEntry[] }>("/audio/library", { entries: [] });
  const action = useAction();
  const [event, setEvent] = useState("impact reveal");
  const [mood, setMood] = useState("ambient mystery");
  const [suggestions, setSuggestions] = useState<unknown>(null);
  const [lastImport, setLastImport] = useState<unknown>(null);
  const [lastMix, setLastMix] = useState<unknown>(null);

  const importInbox = async () => {
    const result = await action.run(() => apiJson<unknown>("/audio/import", { method: "POST" }));
    if (result) {
      setLastImport(result);
      await library.reload();
    }
  };

  const suggest = async () => {
    const result = await action.run(() =>
      apiJson<unknown>("/audio/suggest", {
        body: JSON.stringify({ event, mood }),
        method: "POST"
      })
    );
    if (result) {
      setSuggestions(result);
    }
  };

  const mixTest = async () => {
    const result = await action.run(() => apiJson<unknown>("/audio/mix-test", { method: "POST" }));
    if (result) {
      setLastMix(result);
    }
  };

  return (
    <section className="page-shell">
      <PageHeader title="Audio Backbone" description="Ingestao local, licenca, tags e sugestao de audio." />
      <div className="grid">
        <article className="panel">
          <h2>Operacoes</h2>
          <div className="form-grid">
            <label>
              Evento SFX
              <input value={event} onChange={(change) => setEvent(change.target.value)} />
            </label>
            <label>
              Mood trilha
              <input value={mood} onChange={(change) => setMood(change.target.value)} />
            </label>
          </div>
          <div className="button-row">
            <button disabled={action.state.loading} onClick={importInbox}>Importar inbox</button>
            <button disabled={action.state.loading} onClick={suggest}>Sugerir</button>
            <button disabled={action.state.loading} onClick={mixTest}>Mix teste</button>
          </div>
          <StatusLine state={action.state} />
        </article>
        <JsonPanel title="Retornos" value={{ importacao: lastImport, mix: lastMix, sugestoes: suggestions }} />
      </div>
      <article className="panel">
        <h2>Catalogo</h2>
        <DataTable
          columns={["titulo", "tipo", "origem", "licenca", "tags", "plataformas"]}
          rows={library.data.entries.map((entry) => [
            entry.title,
            entry.kind,
            entry.sourceName,
            entry.license,
            entry.tags.join(", "),
            platformSummary(entry.platformSafety)
          ])}
        />
        <StatusLine error={library.error} />
      </article>
    </section>
  );
}

function CodexConsole() {
  const jobs = useResource<{ jobs: CodexJob[] }>("/codex/jobs", { jobs: [] });
  const action = useAction();
  const [prompt, setPrompt] = useState("Return a one-line status for CanalOS bootstrap.");
  const [cwd, setCwd] = useState("/home/natan/code/canalos");
  const [last, setLast] = useState<unknown>(null);

  const ping = async () => {
    const result = await action.run(() => apiJson<unknown>("/codex/ping"));
    if (result) {
      setLast(result);
    }
  };

  const runJob = async () => {
    const result = await action.run(() =>
      apiJson<unknown>("/codex/run", {
        body: JSON.stringify({ cwd, prompt }),
        method: "POST"
      })
    );
    if (result) {
      setLast(result);
      await jobs.reload();
    }
  };

  const checkAppServer = async () => {
    const result = await action.run(() => apiJson<unknown>("/codex/app-server/check", { method: "POST" }));
    if (result) {
      setLast(result);
      await jobs.reload();
    }
  };

  const generateSdk = async () => {
    const result = await action.run(() =>
      apiJson<unknown>("/codex/app-server/generate-sdk", { method: "POST" })
    );
    if (result) {
      setLast(result);
      await jobs.reload();
    }
  };

  return (
    <section className="page-shell">
      <PageHeader title="Codex Console" description="Ping, jobs JSONL e checagem real do App Server local." />
      <div className="grid">
        <article className="panel">
          <h2>Comando</h2>
          <div className="form-grid">
            <label className="full">
              CWD
              <input value={cwd} onChange={(change) => setCwd(change.target.value)} />
            </label>
            <label className="full">
              Prompt
              <textarea value={prompt} onChange={(change) => setPrompt(change.target.value)} rows={5} />
            </label>
          </div>
          <div className="button-row">
            <button disabled={action.state.loading} onClick={ping}>Ping</button>
            <button disabled={action.state.loading} onClick={runJob}>Rodar job</button>
            <button disabled={action.state.loading} onClick={checkAppServer}>Check App Server</button>
            <button disabled={action.state.loading} onClick={generateSdk}>Gerar SDK/schema</button>
          </div>
          <StatusLine state={action.state} />
        </article>
        <JsonPanel title="Ultimo retorno" value={last} />
      </div>
      <article className="panel">
        <h2>Jobs Codex</h2>
        <DataTable
          columns={["id", "tipo", "status", "summary", "jsonl", "stderr", "last"]}
          rows={jobs.data.jobs.slice(0, 12).map((job) => [
            job.id,
            job.type ?? "codex",
            job.status,
            job.summary ?? job.errorSummary ?? "",
            <PathValue key="log" value={job.logPath} />,
            <PathValue key="err" value={job.stderrPath} />,
            <PathValue key="last" value={job.lastMessagePath ?? job.outputPath} />
          ])}
        />
        <StatusLine error={jobs.error} />
      </article>
    </section>
  );
}

function RenderQueue() {
  const jobs = useResource<{ jobs: RenderJob[] }>("/render/jobs", { jobs: [] });
  const action = useAction();
  const [compositionId, setCompositionId] = useState<"historia-curta" | "whatif-curto">("historia-curta");
  const [scriptTitle, setScriptTitle] = useState("CanalOS Render Test");
  const [last, setLast] = useState<unknown>(null);

  const render = async () => {
    const result = await action.run(() =>
      apiJson<unknown>("/render/test", {
        body: JSON.stringify({ compositionId, scriptTitle }),
        method: "POST"
      })
    );
    if (result) {
      setLast(result);
      await jobs.reload();
    }
  };

  return (
    <section className="page-shell">
      <PageHeader title="Render Queue" description="Disparo de render vertical e artefatos gerados." />
      <div className="grid">
        <article className="panel">
          <h2>Novo render</h2>
          <div className="form-grid">
            <label>
              Composicao
              <select
                value={compositionId}
                onChange={(event) => setCompositionId(event.target.value as "historia-curta" | "whatif-curto")}
              >
                <option value="historia-curta">historia-curta</option>
                <option value="whatif-curto">whatif-curto</option>
              </select>
            </label>
            <label>
              Titulo
              <input value={scriptTitle} onChange={(change) => setScriptTitle(change.target.value)} />
            </label>
          </div>
          <button disabled={action.state.loading} onClick={render}>Render teste</button>
          <StatusLine state={action.state} />
        </article>
        <JsonPanel title="Ultimo render" value={last} />
      </div>
      <article className="panel">
        <h2>Fila persistida</h2>
        <DataTable
          columns={["id", "composicao", "status", "summary", "props", "output", "log"]}
          rows={jobs.data.jobs.slice(0, 12).map((job) => [
            job.id,
            job.compositionId,
            job.status,
            job.summary ?? job.errorSummary ?? "",
            <PathValue key="props" value={job.payloadPath} />,
            <PathValue key="out" value={job.outputPath} />,
            <PathValue key="log" value={job.logPath} />
          ])}
        />
        <StatusLine error={jobs.error} />
      </article>
    </section>
  );
}

function StoryboardStudioRoute() {
  const action = useAction();
  const prompts = useResource<{ entries: PromptLibraryEntry[] }>("/api/prompt-library", { entries: [] });
  const templates = useResource<{ templates: SceneTemplate[] }>("/api/storyboard-support/templates", { templates: [] });
  const storyboards = useResource<{ storyboards: StoryboardSummary[] }>("/api/storyboards", { storyboards: [] });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<StoryboardDetail | null>(null);
  const [renderJson, setRenderJson] = useState<unknown>(null);
  const [activeTab, setActiveTab] = useState<"script" | "storyboard" | "render">("storyboard");
  const [storyboardForm, setStoryboardForm] = useState({
    language: "pt-BR",
    scriptText:
      "Roma parecia eterna. Mas rachou por dentro. Quando as invasoes chegaram, o sistema ja estava exausto.",
    targetDurationMs: 30000,
    targetPlatform: "youtube_shorts",
    templateKey: "history_drama",
    title: "Como Roma rachou"
  });
  const [sceneDrafts, setSceneDrafts] = useState<Record<string, StoryboardScene>>({});

  const loadDetail = useCallback(async (storyboardId: string) => {
    const payload = await apiJson<StoryboardDetail>(`/api/storyboards/${storyboardId}`);
    setDetail(payload);
    setSceneDrafts(Object.fromEntries(payload.scenes.map((scene) => [scene.id, scene])));
  }, []);

  useEffect(() => {
    if (!selectedId && storyboards.data.storyboards[0]?.id) {
      setSelectedId(storyboards.data.storyboards[0].id);
    }
  }, [selectedId, storyboards.data.storyboards]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    void loadDetail(selectedId);
  }, [loadDetail, selectedId]);

  const reloadAll = async (preferredId?: string) => {
    await storyboards.reload();
    if (preferredId ?? selectedId) {
      await loadDetail(preferredId ?? selectedId!);
    }
  };

  const createNewStoryboard = async () => {
    const result = await action.run(() =>
      apiJson<StoryboardDetail>("/api/storyboards", {
        body: JSON.stringify(storyboardForm),
        method: "POST"
      })
    );
    if (result) {
      setSelectedId(result.storyboard.id);
      setDetail(result);
      setSceneDrafts(Object.fromEntries(result.scenes.map((scene) => [scene.id, scene])));
      setActiveTab("storyboard");
      await storyboards.reload();
    }
  };

  const refreshExport = async () => {
    if (!selectedId) return;
    const result = await action.run(() =>
      apiJson<unknown>(`/api/storyboards/${selectedId}/export-render-json`, { method: "POST" })
    );
    if (result) {
      setRenderJson(result);
      setActiveTab("render");
    }
  };

  const runAuthenticity = async () => {
    if (!selectedId) return;
    const result = await action.run(() =>
      apiJson<unknown>(`/api/storyboards/${selectedId}/authenticity-check`, {
        body: JSON.stringify({ priorHooks: [storyboardForm.scriptText.split(".")[0]?.trim()].filter(Boolean) }),
        method: "POST"
      })
    );
    if (result) {
      await reloadAll();
    }
  };

  const autoStoryboard = async () => {
    if (!selectedId) return;
    const result = await action.run(() =>
      apiJson<StoryboardDetail>(`/api/storyboards/${selectedId}/auto-storyboard`, {
        body: JSON.stringify({ scriptText: storyboardForm.scriptText }),
        method: "POST"
      })
    );
    if (result) {
      await reloadAll(selectedId);
    }
  };

  const addScene = async () => {
    if (!selectedId) return;
    const result = await action.run(() =>
      apiJson<{ scene: StoryboardScene }>(`/api/storyboards/${selectedId}/scenes`, {
        body: JSON.stringify({ sceneTitle: "Nova cena", orderIndex: detail?.scenes.length ?? 0 }),
        method: "POST"
      })
    );
    if (result) {
      await reloadAll(selectedId);
    }
  };

  const saveScene = async (sceneId: string) => {
    if (!selectedId || !sceneDrafts[sceneId]) return;
    const draft = sceneDrafts[sceneId];
    await action.run(() =>
      apiJson<{ scene: StoryboardScene }>(`/api/storyboards/${selectedId}/scenes/${sceneId}`, {
        body: JSON.stringify(draft),
        method: "PATCH"
      })
    );
    await reloadAll(selectedId);
  };

  const duplicateScene = async (scene: StoryboardScene) => {
    if (!selectedId) return;
    await action.run(() =>
      apiJson<{ scene: StoryboardScene }>(`/api/storyboards/${selectedId}/scenes`, {
        body: JSON.stringify({
          ...scene,
          orderIndex: scene.orderIndex + 1,
          sceneTitle: `${scene.sceneTitle} copia`
        }),
        method: "POST"
      })
    );
    await reloadAll(selectedId);
  };

  const removeScene = async (sceneId: string) => {
    if (!selectedId) return;
    await action.run(() =>
      apiJson<{ deleted: boolean }>(`/api/storyboards/${selectedId}/scenes/${sceneId}`, {
        method: "DELETE"
      })
    );
    await reloadAll(selectedId);
  };

  const moveScene = async (scene: StoryboardScene, direction: -1 | 1) => {
    if (!selectedId || !detail) return;
    const sorted = [...detail.scenes].sort((left, right) => left.orderIndex - right.orderIndex);
    const index = sorted.findIndex((entry) => entry.id === scene.id);
    const neighbor = sorted[index + direction];
    if (!neighbor) return;
    await action.run(async () => {
      await apiJson(`/api/storyboards/${selectedId}/scenes/${scene.id}`, {
        body: JSON.stringify({ orderIndex: neighbor.orderIndex }),
        method: "PATCH"
      });
      await apiJson(`/api/storyboards/${selectedId}/scenes/${neighbor.id}`, {
        body: JSON.stringify({ orderIndex: scene.orderIndex }),
        method: "PATCH"
      });
      return true;
    });
    await reloadAll(selectedId);
  };

  const suggestedPrompts = prompts.data.entries.filter((entry) =>
    ["narration", "music", "sfx", "asset", "storyboard", "authenticity"].includes(entry.category)
  );

  return (
    <section className="page-shell">
      <PageHeader title="Storyboard Studio" description="Geracao, edicao de cenas, export de render e autenticidade." />
      <div className="grid">
        <article className="panel">
          <h2>Novo storyboard</h2>
          <div className="form-grid">
            <label className="full">
              Titulo
              <input value={storyboardForm.title} onChange={(event) => setStoryboardForm((current) => ({ ...current, title: event.target.value }))} />
            </label>
            <label>
              Idioma
              <select value={storyboardForm.language} onChange={(event) => setStoryboardForm((current) => ({ ...current, language: event.target.value }))}>
                <option value="pt-BR">pt-BR</option>
                <option value="en">en</option>
              </select>
            </label>
            <label>
              Plataforma
              <select value={storyboardForm.targetPlatform} onChange={(event) => setStoryboardForm((current) => ({ ...current, targetPlatform: event.target.value }))}>
                <option value="youtube_shorts">youtube_shorts</option>
                <option value="tiktok">tiktok</option>
                <option value="youtube_long">youtube_long</option>
              </select>
            </label>
            <label>
              Duracao alvo
              <input
                type="number"
                value={storyboardForm.targetDurationMs}
                onChange={(event) => setStoryboardForm((current) => ({ ...current, targetDurationMs: Number(event.target.value) || 30000 }))}
              />
            </label>
            <label>
              Template
              <select value={storyboardForm.templateKey} onChange={(event) => setStoryboardForm((current) => ({ ...current, templateKey: event.target.value }))}>
                {templates.data.templates.map((template) => (
                  <option key={template.key} value={template.key}>{template.key}</option>
                ))}
              </select>
            </label>
            <label className="full">
              Roteiro
              <textarea value={storyboardForm.scriptText} onChange={(event) => setStoryboardForm((current) => ({ ...current, scriptText: event.target.value }))} rows={6} />
            </label>
          </div>
          <div className="button-row">
            <button disabled={action.state.loading} onClick={createNewStoryboard}>Gerar storyboard</button>
            <button disabled={action.state.loading || !selectedId} onClick={autoStoryboard}>Regenerar cenas</button>
            <button disabled={action.state.loading || !selectedId} onClick={addScene}>Nova cena</button>
            <button disabled={action.state.loading || !selectedId} onClick={runAuthenticity}>Authenticity Guard</button>
            <button disabled={action.state.loading || !selectedId} onClick={refreshExport}>Exportar JSON</button>
          </div>
          <StatusLine state={action.state} />
        </article>
        <article className="panel">
          <h2>Storyboards persistidos</h2>
          <ul className="compact-list">
            {storyboards.data.storyboards.map((item) => (
              <li key={item.id}>
                <button className="text-button" onClick={() => setSelectedId(item.id)}>{item.title}</button>
                <span>{item.templateKey} · {Math.round(item.targetDurationMs / 1000)}s · {item.status}</span>
              </li>
            ))}
          </ul>
          <StatusLine error={storyboards.error} />
        </article>
      </div>

      <div className="button-row tabs-row">
        <button onClick={() => setActiveTab("script")}>Roteiro</button>
        <button onClick={() => setActiveTab("storyboard")}>Storyboard</button>
        <button onClick={() => setActiveTab("render")}>Render JSON</button>
      </div>

      <StoryboardStudioPage
        actionState={action.state}
        activeTab={activeTab}
        promptSuggestions={suggestedPrompts.slice(0, 6).map((entry) => ({
          category: entry.category,
          key: entry.key,
          title: entry.title
        }))}
        renderJson={renderJson}
        storyboard={detail}
      />

      {detail ? (
        <article className="panel">
          <h2>Editar cenas</h2>
          <div className="scene-editor-list">
            {detail.scenes
              .slice()
              .sort((left, right) => left.orderIndex - right.orderIndex)
              .map((scene) => {
                const draft = sceneDrafts[scene.id] ?? scene;
                return (
                  <section key={scene.id} className="scene-editor-card">
                    <div className="button-row scene-actions">
                      <strong>{draft.orderIndex + 1}. {draft.sceneTitle}</strong>
                      <button onClick={() => moveScene(draft, -1)}>Subir</button>
                      <button onClick={() => moveScene(draft, 1)}>Descer</button>
                      <button onClick={() => duplicateScene(draft)}>Duplicar</button>
                      <button onClick={() => removeScene(scene.id)}>Apagar</button>
                      <button onClick={() => saveScene(scene.id)}>Salvar</button>
                    </div>
                    <div className="form-grid">
                      <label><span>Titulo</span><input value={draft.sceneTitle} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, sceneTitle: event.target.value } }))} /></label>
                      <label><span>Beat</span><input value={draft.beatLabel} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, beatLabel: event.target.value } }))} /></label>
                      <label><span>Duracao</span><input type="number" value={draft.durationMs} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, durationMs: Number(event.target.value) || draft.durationMs } }))} /></label>
                      <label><span>Template</span><input value={draft.templateType} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, templateType: event.target.value } }))} /></label>
                      <label className="full"><span>Objetivo</span><textarea rows={2} value={draft.objective} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, objective: event.target.value } }))} /></label>
                      <label className="full"><span>Narracao</span><textarea rows={3} value={draft.narrationText} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, narrationText: event.target.value } }))} /></label>
                      <label className="full"><span>Texto on-screen</span><textarea rows={2} value={draft.onScreenText} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, onScreenText: event.target.value } }))} /></label>
                      <label className="full"><span>Visual</span><textarea rows={3} value={draft.visualDescription} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, visualDescription: event.target.value } }))} /></label>
                      <label><span>Camera</span><input value={draft.cameraDirection} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, cameraDirection: event.target.value } }))} /></label>
                      <label><span>Motion</span><input value={draft.motionDirection} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, motionDirection: event.target.value } }))} /></label>
                      <label><span>SFX</span><input value={draft.sfxTags.join(", ")} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, sfxTags: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) } }))} /></label>
                      <label><span>Musica</span><input value={draft.musicTags.join(", ")} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, musicTags: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) } }))} /></label>
                      <label className="full"><span>Notas</span><textarea rows={2} value={draft.renderNotes} onChange={(event) => setSceneDrafts((current) => ({ ...current, [scene.id]: { ...draft, renderNotes: event.target.value } }))} /></label>
                    </div>
                  </section>
                );
              })}
          </div>
        </article>
      ) : null}
    </section>
  );
}

function PromptLibraryRoute() {
  const entries = useResource<{ entries: PromptLibraryEntry[] }>("/api/prompt-library", { entries: [] });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const filtered = entries.data.entries.filter((entry) => {
    const matchesCategory = category === "all" || entry.category === category;
    const matchesQuery =
      query.length === 0 ||
      entry.title.toLowerCase().includes(query.toLowerCase()) ||
      entry.key.toLowerCase().includes(query.toLowerCase()) ||
      entry.tags.join(" ").toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });
  const selected = filtered[0] ?? entries.data.entries[0];
  const exampleVariables = Object.fromEntries(
    Object.keys(selected?.variablesSchema.properties ?? {}).map((key) => [key, key.replace(/_/g, " ")])
  );
  const renderedExample = selected
    ? selected.promptTemplate.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => exampleVariables[key] ?? "")
    : "";

  const copyPrompt = async () => {
    if (!selected) return;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(renderedExample || selected.promptTemplate);
    }
  };

  return (
    <section className="page-shell">
      <PageHeader title="Prompt Library" description="Prompts seeded, filtraveis e prontos para copiar." />
      <div className="grid">
        <article className="panel">
          <h2>Filtro</h2>
          <div className="form-grid">
            <label>
              Busca
              <input value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label>
              Categoria
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">all</option>
                {Array.from(new Set(entries.data.entries.map((entry) => entry.category))).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <StatusLine error={entries.error} />
        </article>
        <article className="panel">
          <h2>Entradas</h2>
          <ul className="compact-list">
            {filtered.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.title}</strong>
                <span>{entry.category} · {entry.providerHint} · {entry.language}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
      {selected ? (
        <article className="panel">
          <div className="button-row">
            <h2>{selected.title}</h2>
            <button onClick={() => void copyPrompt()}>Copiar prompt</button>
          </div>
          <p>{selected.key} · {selected.tags.join(", ")}</p>
          <div className="grid wide-left">
            <article className="panel">
              <h2>Template</h2>
              <pre>{selected.promptTemplate}</pre>
            </article>
            <article className="panel">
              <h2>Exemplo preenchido</h2>
              <pre>{renderedExample}</pre>
            </article>
          </div>
        </article>
      ) : null}
    </section>
  );
}

function KnowledgeSystemRoute() {
  const sections = useResource<{ sections: KnowledgeSection[] }>("/api/docs/knowledge", { sections: [] });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [section, setSection] = useState<KnowledgeSection | null>(null);

  useEffect(() => {
    if (!selectedSlug && sections.data.sections[0]?.slug) {
      setSelectedSlug(sections.data.sections[0].slug);
    }
  }, [selectedSlug, sections.data.sections]);

  useEffect(() => {
    if (!selectedSlug) return;
    void apiJson<KnowledgeSection>(`/api/docs/knowledge/${selectedSlug}`).then(setSection).catch(() => setSection(null));
  }, [selectedSlug]);

  return (
    <section className="page-shell">
      <PageHeader title="Knowledge System" description="Documentacao navegavel dentro do software e versionada no repositorio." />
      <div className="grid wide-left">
        <article className="panel">
          <h2>Secoes</h2>
          <ul className="compact-list">
            {sections.data.sections.map((entry) => (
              <li key={entry.slug}>
                <button className="text-button" onClick={() => setSelectedSlug(entry.slug)}>{entry.title}</button>
                <span>{entry.path}</span>
              </li>
            ))}
          </ul>
          <StatusLine error={sections.error} />
        </article>
        <article className="panel">
          <h2>{section?.title ?? "Selecione uma secao"}</h2>
          {section ? <pre>{section.content}</pre> : <p className="empty">aguardando secao</p>}
        </article>
      </div>
    </section>
  );
}

function DataTable(props: { columns: string[]; rows: Array<Array<React.ReactNode>> }) {
  if (props.rows.length === 0) {
    return <p className="empty">sem registros ainda</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {props.columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JsonPanel(props: { title: string; value: unknown }) {
  const formatted = useMemo(() => JSON.stringify(props.value ?? {}, null, 2), [props.value]);

  return (
    <article className="panel">
      <h2>{props.title}</h2>
      <pre>{formatted}</pre>
    </article>
  );
}

function platformSummary(platforms: AudioEntry["platformSafety"]) {
  return Object.entries(platforms)
    .map(([platform, safe]) => `${platform}:${safe ? "ok" : "risco"}`)
    .join(" · ");
}

export function App() {
  const location = useLocation();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-badge">C</span>
          <div>
            <strong>CanalOS</strong>
            <span>operacao local</span>
          </div>
        </div>
        <nav>
          {pages.map((page) => (
            <Link
              key={page.path}
              className={location.pathname === page.path ? "nav-link active" : "nav-link"}
              to={page.path}
            >
              <strong>{page.title}</strong>
              <span>{page.slug}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <main className="content">
        <Routes>
          <Route element={<Dashboard />} path="/" />
          <Route element={<TtsLab />} path="/tts-lab" />
          <Route element={<AudioBackbone />} path="/audio-backbone" />
          <Route element={<CodexConsole />} path="/codex-console" />
          <Route element={<RenderQueue />} path="/render-queue" />
          <Route element={<StoryboardStudioRoute />} path="/storyboard-studio" />
          <Route element={<PromptLibraryRoute />} path="/prompt-library" />
          <Route element={<KnowledgeSystemRoute />} path="/knowledge-system" />
        </Routes>
      </main>
    </div>
  );
}
