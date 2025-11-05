"use client";

import { FormEvent, useState } from "react";

import styles from "./page.module.css";
import type {
  AgentMode,
  AgentWorkflowResponse,
  GeneratedAsset,
  SocialPlatform,
} from "@/lib/types";

const modeOptions: { label: string; value: AgentMode; helper: string }[] = [
  {
    label: "Image",
    value: "image",
    helper: "High-resolution square visuals ideal for carousels and thumbnails.",
  },
  {
    label: "Video",
    value: "video",
    helper: "15-second cinematic shot perfect for Reels, Shorts, and TikTok.",
  },
];

const platformOptions: {
  label: string;
  value: SocialPlatform;
  helper: string;
}[] = [
  { label: "Instagram", value: "instagram", helper: "Feed & stories" },
  { label: "Facebook", value: "facebook", helper: "Pages & groups" },
  { label: "TikTok", value: "tiktok", helper: "Vertical short-form" },
  { label: "YouTube", value: "youtube", helper: "Shorts & community" },
  { label: "LinkedIn", value: "linkedin", helper: "Company & personal" },
  { label: "X", value: "x", helper: "Timeline & fleets" },
];

export default function Home() {
  const [prompt, setPrompt] = useState(
    "Launch teaser for our AI-powered productivity suite focusing on creators.",
  );
  const [caption, setCaption] = useState("Turn your ideas into assets in seconds. #AIAgent");
  const [modes, setModes] = useState<AgentMode[]>(["image", "video"]);
  const [platforms, setPlatforms] = useState<SocialPlatform[]>([
    "instagram",
    "tiktok",
    "youtube",
  ]);
  const [autoPublish, setAutoPublish] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentWorkflowResponse | null>(null);

  function toggleMode(mode: AgentMode) {
    setModes((current) => {
      if (current.includes(mode)) {
        return current.filter((item) => item !== mode);
      }
      return [...current, mode];
    });
  }

  function togglePlatform(platform: SocialPlatform) {
    setPlatforms((current) => {
      if (current.includes(platform)) {
        return current.filter((item) => item !== platform);
      }
      return [...current, platform];
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          caption,
          modes,
          platforms,
          autoPublish,
        }),
      });

      if (!response.ok) {
        const message = await extractErrorMessage(response);
        throw new Error(message ?? "Workflow failed");
      }

      const data = (await response.json()) as AgentWorkflowResponse;
      setResult(data);
    } catch (workflowError) {
      setResult(null);
      setError(
        workflowError instanceof Error
          ? workflowError.message
          : "Unknown error while running the agent",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <main className={styles.layout}>
        <header className={styles.hero}>
          <div>
            <p className={styles.badge}>Multimodal Launchpad</p>
            <h1>Deploy an AI social team in a single click.</h1>
            <p className={styles.subtitle}>
              Generate cinematic videos, polished images, and publish everywhere without leaving the dashboard.
            </p>
          </div>
        </header>

        <section className={styles.panelGrid}>
          <form className={styles.card} onSubmit={handleSubmit}>
            <div className={styles.fieldGroup}>
              <label htmlFor="prompt">Creative brief</label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe the concept, mood, and call-to-action..."
                minLength={10}
                required
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="caption">Auto-caption</label>
              <input
                id="caption"
                type="text"
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                maxLength={500}
                placeholder="Caption that works across platforms"
              />
            </div>

            <fieldset className={styles.fieldset}>
              <legend>Asset types</legend>
              <div className={styles.optionGrid}>
                {modeOptions.map((option) => {
                  const active = modes.includes(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`${styles.toggle} ${active ? styles.toggleActive : ""}`}
                      onClick={() => toggleMode(option.value)}
                    >
                      <span className={styles.toggleLabel}>{option.label}</span>
                      <span className={styles.toggleHelper}>{option.helper}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className={styles.fieldset}>
              <legend>Social rollout</legend>
              <div className={styles.optionGrid}>
                {platformOptions.map((option) => {
                  const active = platforms.includes(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`${styles.toggle} ${active ? styles.toggleActive : ""}`}
                      onClick={() => togglePlatform(option.value)}
                    >
                      <span className={styles.toggleLabel}>{option.label}</span>
                      <span className={styles.toggleHelper}>{option.helper}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className={styles.publishRow}>
              <label className={styles.switchLabel}>
                <input
                  type="checkbox"
                  checked={autoPublish}
                  onChange={(event) => setAutoPublish(event.target.checked)}
                />
                Auto publish once assets render
              </label>
              <button className={styles.primaryButton} type="submit" disabled={loading || modes.length === 0}>
                {loading ? "Running agent..." : "Generate & Publish"}
              </button>
            </div>

            {error ? <p className={styles.error}>{error}</p> : null}
          </form>

          <div className={styles.card}>
            <h2>Activity Timeline</h2>
            <p className={styles.helperText}>
              Track generated assets, captions, and delivery status in real-time.
            </p>

            {result ? (
              <div className={styles.timeline}>
                <div className={styles.timelineBlock}>
                  <div>
                    <h3>Creative Assets</h3>
                    <p className={styles.helperText}>{result.caption}</p>
                  </div>
                  {result.assets.length === 0 ? (
                    <p className={styles.helperText}>No assets yet. Add a mode and relaunch.</p>
                  ) : (
                    <ul className={styles.assetList}>
                      {result.assets.map((asset) => (
                        <li key={asset.id} className={styles.assetCard}>
                          <AssetPreview asset={asset} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className={styles.timelineBlock}>
                  <h3>Distribution</h3>
                  {result.publishResults.length === 0 ? (
                    <p className={styles.helperText}>Select platforms to publish automatically.</p>
                  ) : (
                    <ul className={styles.statusList}>
                      {result.publishResults.map((publish) => (
                        <li key={publish.platform} className={styles.statusItem}>
                          <span className={`${styles.statusDot} ${publish.success ? styles.statusSuccess : styles.statusPending}`} />
                          <div className={styles.statusBody}>
                            <strong className={styles.statusTitle}>{labelForPlatform(publish.platform)}</strong>
                            <span className={styles.statusMessage}>{publish.message}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>
                  Configure the creative brief, choose where to launch, and fire the agent to populate your launch timeline.
                </p>
                <ul>
                  <li>Generate multimodal assets simultaneously</li>
                  <li>Auto-caption is optimized for every network</li>
                  <li>One click syndication across your social stack</li>
                </ul>
              </div>
            )}
          </div>
        </section>

        <footer className={styles.footer}>
          <div>
            <p className={styles.footerTitle}>Connected platforms</p>
            <div className={styles.platformPills}>
              {platformOptions.map((option) => (
                <span key={option.value} className={styles.platformPill}>
                  {option.label}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.footerHint}>
            <p>
              Provide API keys via environment variables to push directly to Buffer or your webhook automation stack.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

function labelForPlatform(platform: SocialPlatform): string {
  return platformOptions.find((option) => option.value === platform)?.label ?? platform;
}

function AssetPreview({ asset }: { asset: GeneratedAsset }) {
  async function handleDownload() {
    try {
      if (asset.url.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = asset.url;
        link.download = `${asset.id}.${asset.type === "image" ? "png" : "mp4"}`;
        link.click();
        return;
      }

      const response = await fetch(asset.url);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${asset.id}.${asset.type === "image" ? "png" : "mp4"}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download asset", error);
    }
  }

  return (
    <article className={styles.assetPanel}>
      <div className={styles.assetMedia}>
        {asset.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset.url} alt={asset.title} />
        ) : (
          <video controls src={asset.url} poster={asset.thumbnailUrl} />
        )}
      </div>
      <div className={styles.assetMeta}>
        <div>
          <p className={styles.assetTitle}>{asset.title}</p>
          <p className={styles.assetSource}>Generated via {asset.source}</p>
        </div>
        <button type="button" className={styles.secondaryButton} onClick={handleDownload}>
          Download
        </button>
      </div>
    </article>
  );
}

async function extractErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const payload = await response.json();
    if (typeof payload?.message === "string") {
      return payload.message;
    }
    if (Array.isArray(payload?.issues) && payload.issues.length > 0) {
      return payload.issues[0]?.message;
    }
  } catch (error) {
    console.error("Failed to parse error payload", error);
  }
  return undefined;
}
