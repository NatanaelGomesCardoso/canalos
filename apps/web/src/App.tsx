import React, { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";

type HealthPayload = {
  channelsCount: number;
  ffmpegBinary: string;
  status: string;
};

type Channel = {
  language: string;
  slug: string;
  title: string;
};

const apiBase = "http://127.0.0.1:4311";

const pages = [
  { path: "/", title: "Dashboard", slug: "dashboard", description: "Panorama do ambiente local." },
  { path: "/channels", title: "Channels", slug: "channels", description: "Os quatro canais ativos." },
  { path: "/topic-radar", title: "Topic Radar", slug: "topic-radar", description: "Radar de pautas e hooks." },
  { path: "/script-lab", title: "Script Lab", slug: "script-lab", description: "Roteiros curtos por canal." },
  { path: "/tts-lab", title: "TTS Lab", slug: "tts-lab", description: "Piper e Kokoro-ONNX." },
  {
    path: "/caption-engine",
    title: "Caption Engine",
    slug: "caption-engine",
    description: "Transcricao e legenda."
  },
  {
    path: "/audio-backbone",
    title: "Audio Backbone",
    slug: "audio-backbone",
    description: "Biblioteca local de trilhas e SFX."
  },
  {
    path: "/render-queue",
    title: "Render Queue",
    slug: "render-queue",
    description: "Composicoes e MP4s."
  },
  {
    path: "/codex-console",
    title: "Codex Console",
    slug: "codex-console",
    description: "Jobs locais com JSONL."
  },
  { path: "/task-bridge", title: "Task Bridge", slug: "task-bridge", description: "Contrato simples de tarefa." },
  { path: "/qc", title: "QC", slug: "qc", description: "Checklist de qualidade." }
];

function useHealth() {
  const [health, setHealth] = useState<HealthPayload | null>(null);

  useEffect(() => {
    fetch(`${apiBase}/health`)
      .then((response) => response.json())
      .then((payload) => setHealth(payload))
      .catch(() => {
        setHealth(null);
      });
  }, []);

  return health;
}

function useChannels() {
  const [channels, setChannels] = useState<Channel[]>([]);

  useEffect(() => {
    fetch(`${apiBase}/channels`)
      .then((response) => response.json())
      .then((payload) => setChannels(payload.channels))
      .catch(() => {
        setChannels([]);
      });
  }, []);

  return channels;
}

function PageShell(props: { description: string; title: string }) {
  const health = useHealth();
  const channels = useChannels();

  return (
    <section className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">CanalOS MVP</p>
          <h1>{props.title}</h1>
          <p>{props.description}</p>
        </div>
        <div className="status-card">
          <strong>{health?.status ?? "offline"}</strong>
          <span>{health ? `${health.channelsCount} canais carregados` : "backend indisponivel"}</span>
        </div>
      </header>
      <div className="grid">
        <article className="panel">
          <h2>Channels</h2>
          <ul>
            {channels.map((channel) => (
              <li key={channel.slug}>
                <strong>{channel.title}</strong>
                <span>{channel.language}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="panel">
          <h2>Infra local</h2>
          <ul>
            <li>
              <strong>API</strong>
              <span>{apiBase}</span>
            </li>
            <li>
              <strong>FFmpeg</strong>
              <span>{health?.ffmpegBinary ?? "aguardando backend"}</span>
            </li>
            <li>
              <strong>Fluxo</strong>
              <span>WSL2 + pnpm + SQLite</span>
            </li>
          </ul>
        </article>
      </div>
    </section>
  );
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
            <span>4 canais curtos com IA local</span>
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
          {pages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={<PageShell title={page.title} description={page.description} />}
            />
          ))}
        </Routes>
      </main>
    </div>
  );
}
