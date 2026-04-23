import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";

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
        </Routes>
      </main>
    </div>
  );
}
