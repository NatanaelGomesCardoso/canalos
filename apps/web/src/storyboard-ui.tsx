import React from "react";

export type StudioActionState = {
  error: string | null;
  loading: boolean;
};

export type StudioStoryboardRecord = {
  authenticitySnapshot?: Record<string, unknown> | null;
  channelDnaSnapshot?: Record<string, unknown> | null;
  id: string;
  language: string;
  slug: string;
  status: string;
  targetDurationMs: number;
  targetPlatform: string;
  templateKey: string;
  title: string;
  updatedAt?: string;
  visualStyleKey: string;
};

export type StudioSceneRecord = {
  assetCandidates?: string[];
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

export type StoryboardStudioPayload = {
  latestAuthenticityReport?: {
    issues: Array<{ code: string; message: string; severity: string }>;
    publishBlock: boolean;
    riskLevel: string;
    riskScore: number;
    suggestions: string[];
  } | null;
  scenes: StudioSceneRecord[];
  storyboard: StudioStoryboardRecord;
};

export type PromptSuggestion = {
  category: string;
  key: string;
  title: string;
};

export function StoryboardStudioPage(props: {
  actionState: StudioActionState;
  activeTab: "script" | "storyboard" | "render";
  promptSuggestions: PromptSuggestion[];
  renderJson?: unknown;
  storyboard: StoryboardStudioPayload | null;
}) {
  const totalDuration = props.storyboard?.scenes.reduce((sum, scene) => sum + scene.durationMs, 0) ?? 0;

  return (
    <section className="page-shell">
      <div className="panel storyboard-hero">
        <div>
          <p className="eyebrow">Storyboard Studio</p>
          <h2>{props.storyboard?.storyboard.title ?? "Nenhum storyboard carregado"}</h2>
          <p className="storyboard-subtitle">
            Edite cenas, monitore risco, gere prompts operacionais e exporte JSON de render sem sair do fluxo.
          </p>
        </div>
        <div className="storyboard-meta">
          <span>{props.storyboard?.storyboard.templateKey ?? "sem template"}</span>
          <strong>{Math.round(totalDuration / 1000)}s totais</strong>
          <span>{props.storyboard?.storyboard.targetPlatform ?? "sem plataforma"}</span>
        </div>
      </div>

      <div className="storyboard-tabs">
        <span className={props.activeTab === "script" ? "storyboard-tab active" : "storyboard-tab"}>Roteiro</span>
        <span className={props.activeTab === "storyboard" ? "storyboard-tab active" : "storyboard-tab"}>Storyboard</span>
        <span className={props.activeTab === "render" ? "storyboard-tab active" : "storyboard-tab"}>Render JSON</span>
      </div>

      {props.actionState.loading ? <p className="status-line">executando...</p> : null}
      {props.actionState.error ? <p className="status-line error">{props.actionState.error}</p> : null}

      {props.storyboard ? (
        <div className="storyboard-layout">
          <article className="panel">
            <h3>Timeline</h3>
            <div className="timeline-strip">
              {props.storyboard.scenes.map((scene) => (
                <div key={scene.id} className="timeline-chip">
                  <strong>{scene.orderIndex + 1}</strong>
                  <span>{Math.round(scene.durationMs / 1000)}s</span>
                </div>
              ))}
            </div>
            <h3>Prompts relacionados</h3>
            <ul className="compact-list">
              {props.promptSuggestions.map((entry) => (
                <li key={entry.key}>
                  <strong>{entry.title}</strong>
                  <span>{entry.category}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="panel storyboard-main">
            <h3>Storyboard</h3>
            {props.storyboard.scenes.length === 0 ? (
              <p className="empty">Crie a primeira cena ou gere automaticamente a partir do roteiro.</p>
            ) : (
              <div className="scene-list">
                {props.storyboard.scenes.map((scene) => (
                  <section key={scene.id} className="scene-card">
                    <div className="scene-card-head">
                      <div>
                        <span className="scene-order">Cena {scene.orderIndex + 1}</span>
                        <h4>{scene.sceneTitle}</h4>
                      </div>
                      <div className="risk-badges">
                        <span className="risk-badge">Contraste {scene.contrastScore}</span>
                        <span className="risk-badge warn">Risco {scene.assetRiskScore}</span>
                        <span className="risk-badge">Esforco {scene.productionEffortScore}</span>
                      </div>
                    </div>
                    <div className="scene-grid">
                      <div><strong>Beat</strong><p>{scene.beatLabel}</p></div>
                      <div><strong>Objetivo</strong><p>{scene.objective}</p></div>
                      <div><strong>Duracao</strong><p>{scene.durationMs} ms</p></div>
                      <div><strong>Template</strong><p>{scene.templateType}</p></div>
                      <div><strong>Narracao</strong><p>{scene.narrationText}</p></div>
                      <div><strong>Texto on-screen</strong><p>{scene.onScreenText}</p></div>
                      <div><strong>Visual</strong><p>{scene.visualDescription}</p></div>
                      <div><strong>Camera</strong><p>{scene.cameraDirection}</p></div>
                      <div><strong>Motion</strong><p>{scene.motionDirection}</p></div>
                      <div><strong>SFX</strong><p>{scene.sfxTags.join(", ") || "sem tags"}</p></div>
                      <div><strong>Musica</strong><p>{scene.musicTags.join(", ") || "sem tags"}</p></div>
                      <div><strong>Notas</strong><p>{scene.renderNotes}</p></div>
                    </div>
                  </section>
                ))}
              </div>
            )}
          </article>

          <article className="panel">
            <h3>JSON de render</h3>
            <pre>{JSON.stringify(props.renderJson ?? { storyboardId: props.storyboard.storyboard.id }, null, 2)}</pre>
            {props.storyboard.latestAuthenticityReport ? (
              <>
                <h3>Authenticity Guard</h3>
                <p>
                  Score {props.storyboard.latestAuthenticityReport.riskScore} ·{" "}
                  {props.storyboard.latestAuthenticityReport.riskLevel}
                </p>
                <ul className="compact-list">
                  {props.storyboard.latestAuthenticityReport.issues.map((issue) => (
                    <li key={issue.code}>
                      <strong>{issue.code}</strong>
                      <span>{issue.message}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </article>
        </div>
      ) : (
        <article className="panel">
          <p className="empty">Nenhum storyboard selecionado.</p>
        </article>
      )}
    </section>
  );
}
