"use client";

import { useState, useEffect, useCallback } from "react";
import { PROVIDERS, CATEGORY_META, STEPS, COST_ESTIMATES } from "../lib/providers";

/* ── helpers ── */
function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr + "Z").getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

/* ── icons ── */
function Ic({ d, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const icons = {
  pencil: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  film: "M2 4h20v16H2zM7 4v16M17 4v16M2 9h5M17 9h5M2 15h5M17 15h5",
  image: "M3 3h18v18H3zM8.5 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM21 15l-5-5L5 21",
  mic: "M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8",
  search: "M21 21l-4.35-4.35M11 4a7 7 0 110 14 7 7 0 010-14z",
  upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 110 6 3 3 0 010-6z",
  eyeOff: "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M1 1l22 22",
  plus: "M12 5v14M5 12h14",
  check: "M5 12l5 5L20 7",
  x: "M18 6L6 18M6 6l12 12",
  play: "M5 3l14 9-14 9V3z",
  zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
};

/* ── components ── */
function Badge({ status }) {
  const map = {
    generating: { bg: "var(--blue-bg)", color: "var(--blue)" },
    review: { bg: "var(--amber-bg)", color: "var(--amber)" },
    published: { bg: "var(--green-bg)", color: "var(--green)" },
    queued: { bg: "rgba(255,255,255,0.04)", color: "var(--text-tertiary)" },
    failed: { bg: "var(--red-bg)", color: "var(--red)" },
  };
  const c = map[status] || map.queued;
  return <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 10, background: c.bg, color: c.color }}>{status}</span>;
}

function StepTracker({ step, humanStep }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
        {STEPS.map((_, i) => {
          const done = i < step;
          const active = i === step && step < 6;
          const isHuman = humanStep === i;
          const bg = done ? (isHuman ? "var(--purple)" : "var(--green)") : active ? "var(--amber)" : "rgba(255,255,255,0.08)";
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: bg, transition: "background 0.3s" }} />
              {i < 5 && <div style={{ width: 16, height: 1, background: "rgba(255,255,255,0.06)" }} />}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {STEPS.map((s, i) => (
          <span key={s} style={{ fontSize: 10, color: humanStep === i ? "var(--purple)" : "var(--text-tertiary)", fontWeight: humanStep === i ? 500 : 400 }}>
            {humanStep === i ? "You" : s}
          </span>
        ))}
      </div>
    </div>
  );
}

function Card({ children, style, ...rest }) {
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", ...style }} {...rest}>
      {children}
    </div>
  );
}

/* ── main app ── */
export default function Home() {
  const [tab, setTab] = useState("pipeline");
  const [jobs, setJobs] = useState([]);
  const [apiKeys, setApiKeys] = useState({});
  const [keyInputs, setKeyInputs] = useState({});
  const [defaults, setDefaults] = useState({});
  const [showKeys, setShowKeys] = useState({});
  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState("Reel");
  const [mode, setMode] = useState("on-demand");
  const [filter, setFilter] = useState("all");
  const [savedFlash, setSavedFlash] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs");
      if (res.ok) setJobs(await res.json());
    } catch (e) { /* ignore */ }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/keys");
      if (res.ok) {
        const data = await res.json();
        setApiKeys(data.keys || {});
        setDefaults(data.settings || {});
      }
    } catch (e) { /* ignore */ }
  }, []);

  useEffect(() => {
    Promise.all([fetchJobs(), fetchSettings()]).then(() => setLoading(false));
    const interval = setInterval(fetchJobs, 5000);
    return () => clearInterval(interval);
  }, [fetchJobs, fetchSettings]);

  const createJob = async () => {
    if (!topic.trim()) return;
    const providers = {};
    for (const cat of Object.keys(PROVIDERS)) {
      providers[cat] = defaults[`default_${cat}`] || PROVIDERS[cat][0].id;
    }
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: topic, format, mode, topic, providers }),
    });
    if (res.ok) {
      setTopic("");
      fetchJobs();
      setTab("pipeline");
    }
  };

  const updateJob = async (id, updates) => {
    await fetch(`/api/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    fetchJobs();
  };

  const saveSettings = async () => {
    await fetch("/api/keys", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keys: keyInputs, settings: defaults }),
    });
    setKeyInputs({});
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
    fetchSettings();
  };

  const filteredJobs = filter === "all" ? jobs : jobs.filter((j) => j.status === filter);
  const stats = {
    total: jobs.length,
    active: jobs.filter((j) => j.status === "generating" || j.status === "queued").length,
    review: jobs.filter((j) => j.status === "review").length,
    published: jobs.filter((j) => j.status === "published").length,
  };

  const getDefault = (cat) => defaults[`default_${cat}`] || PROVIDERS[cat]?.[0]?.id || "";

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "var(--text-tertiary)" }}>
        Loading...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "32px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: "linear-gradient(135deg, var(--bg-elevated) 0%, #0f3460 100%)",
          border: "1px solid var(--border-hover)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ color: "var(--gold)", fontSize: 18, fontFamily: "var(--font-display)", fontWeight: 600 }}>L</span>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>Luxe content factory</div>
          <div style={{ fontSize: 12, color: "var(--text-tertiary)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
            Weird & wonderful luxury news
          </div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 11, color: "var(--text-tertiary)" }}>localhost:3333</div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, marginBottom: 24, background: "var(--bg-card)", borderRadius: "var(--radius)", padding: 3, border: "1px solid var(--border)" }}>
        {[["pipeline", "Pipeline"], ["create", "Create"], ["library", "Library"], ["settings", "Settings"]].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            style={{
              flex: 1, padding: "9px 0", borderRadius: 8, fontSize: 13, fontWeight: 500,
              background: tab === k ? "var(--bg-elevated)" : "transparent",
              color: tab === k ? "var(--gold)" : "var(--text-tertiary)",
              border: tab === k ? "1px solid var(--border-hover)" : "1px solid transparent",
            }}
          >{label}</button>
        ))}
      </div>

      {/* ━━ Pipeline ━━ */}
      {tab === "pipeline" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 18 }}>
            {[["This week", stats.total], ["In progress", stats.active], ["Review", stats.review], ["Published", stats.published]].map(([l, v]) => (
              <div key={l} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 14px" }}>
                <div style={{ fontSize: 10, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "var(--font-display)", color: "var(--gold)" }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 5, marginBottom: 14 }}>
            {["all", "generating", "review", "queued", "published"].map((s) => (
              <button key={s} onClick={() => setFilter(s)} style={{
                fontSize: 11, padding: "4px 12px", borderRadius: 12,
                background: filter === s ? "var(--gold-muted)" : "transparent",
                color: filter === s ? "var(--gold)" : "var(--text-tertiary)",
                border: "1px solid " + (filter === s ? "var(--border-active)" : "var(--border)"),
                textTransform: "capitalize",
              }}>{s}</button>
            ))}
          </div>

          {filteredJobs.length === 0 && (
            <div style={{ textAlign: "center", padding: 40, color: "var(--text-tertiary)", fontSize: 13 }}>
              No jobs yet. Go to Create to make your first piece.
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filteredJobs.map((job) => (
              <Card key={job.id} style={{ padding: "14px 16px", opacity: job.status === "published" ? 0.55 : 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{job.title}</div>
                    <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>
                      {job.format} &middot; {job.mode} &middot; {timeAgo(job.created_at)}
                    </div>
                  </div>
                  <Badge status={job.status} />
                </div>
                <StepTracker step={job.step} humanStep={job.human_step} />
                {job.status === "review" && (
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <button onClick={() => updateJob(job.id, { status: "published", step: 6 })} style={{
                      background: "var(--green-bg)", color: "var(--green)", border: "1px solid rgba(52,211,153,0.2)", fontSize: 12,
                    }}>Approve & publish</button>
                    <button onClick={() => updateJob(job.id, { status: "failed" })} style={{
                      background: "transparent", color: "var(--text-tertiary)", border: "1px solid var(--border)", fontSize: 12,
                    }}>Reject</button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ━━ Create ━━ */}
      {tab === "create" && (
        <div>
          <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>New content piece</div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: "var(--text-tertiary)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Topic or idea</label>
            <input
              type="text" value={topic} onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. 'Hermès café in Kyoto' or 'weirdest luxury product this week'"
              style={{ fontSize: 14, padding: "12px 14px" }}
              onKeyDown={(e) => e.key === "Enter" && createJob()}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
            <div>
              <label style={{ fontSize: 11, color: "var(--text-tertiary)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Format</label>
              <div style={{ display: "flex", gap: 6 }}>
                {["Reel", "YT Short", "YT Long"].map((f) => (
                  <button key={f} onClick={() => setFormat(f)} style={{
                    flex: 1, padding: "8px 0", borderRadius: 8,
                    background: format === f ? "var(--gold-muted)" : "var(--bg-card)",
                    color: format === f ? "var(--gold)" : "var(--text-tertiary)",
                    border: "1px solid " + (format === f ? "var(--border-active)" : "var(--border)"),
                    fontSize: 12, fontWeight: 500,
                  }}>{f}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ fontSize: 11, color: "var(--text-tertiary)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Mode</label>
              <div style={{ display: "flex", gap: 6 }}>
                {["autopilot", "co-pilot", "on-demand"].map((m) => (
                  <button key={m} onClick={() => setMode(m)} style={{
                    flex: 1, padding: "8px 0", borderRadius: 8,
                    background: mode === m ? "var(--gold-muted)" : "var(--bg-card)",
                    color: mode === m ? "var(--gold)" : "var(--text-tertiary)",
                    border: "1px solid " + (mode === m ? "var(--border-active)" : "var(--border)"),
                    fontSize: 11, fontWeight: 500, textTransform: "capitalize",
                  }}>{m}</button>
                ))}
              </div>
            </div>
          </div>

          <Card style={{ padding: 24, textAlign: "center", marginBottom: 18, borderStyle: "dashed", cursor: "pointer" }}>
            <div style={{ color: "var(--text-tertiary)", marginBottom: 4 }}><Ic d={icons.plus} size={20} /></div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Drop your own assets — voiceover, footage, script</div>
            <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 4 }}>The pipeline fills in whatever you don't provide</div>
          </Card>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8, color: "var(--text-secondary)" }}>Providers for this job</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {["llm", "video", "image", "tts", "news"].map((cat) => (
                <div key={cat} style={{ background: "var(--bg-surface)", borderRadius: "var(--radius-sm)", padding: "8px 10px" }}>
                  <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>{CATEGORY_META[cat].label}</div>
                  <select value={getDefault(cat)} onChange={(e) => setDefaults((p) => ({ ...p, [`default_${cat}`]: e.target.value }))}>
                    {PROVIDERS[cat].map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <button onClick={createJob} style={{
            width: "100%", padding: "13px 0", borderRadius: "var(--radius)",
            background: "linear-gradient(135deg, var(--bg-elevated) 0%, #0f3460 100%)",
            color: "var(--gold)", fontSize: 14, fontWeight: 500,
            border: "1px solid var(--border-hover)", letterSpacing: "0.01em",
          }}>
            Create content piece
          </button>
        </div>
      )}

      {/* ━━ Library ━━ */}
      {tab === "library" && (
        <div>
          <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Content library</div>
          {jobs.filter((j) => j.status === "published" || j.status === "review").length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "var(--text-tertiary)", fontSize: 13 }}>
              No published content yet.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {jobs.filter((j) => j.status === "published" || j.status === "review").map((job) => (
                <Card key={job.id} style={{ overflow: "hidden" }}>
                  <div style={{
                    height: 110, background: "linear-gradient(135deg, var(--bg-elevated) 0%, #0f3460 100%)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", border: "1.5px solid rgba(226,181,90,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold-dim)" }}>
                      <Ic d={icons.play} size={14} />
                    </div>
                  </div>
                  <div style={{ padding: "10px 14px" }}>
                    <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, lineHeight: 1.3 }}>{job.title}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{job.format} &middot; {timeAgo(job.created_at)}</span>
                      <Badge status={job.status} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ━━ Settings ━━ */}
      {tab === "settings" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 500 }}>API keys & providers</div>
              <div style={{ fontSize: 12, color: "var(--text-tertiary)", marginTop: 2 }}>Manage connections and choose defaults for each pipeline stage</div>
            </div>
            <button onClick={saveSettings} style={{
              padding: "8px 22px", borderRadius: "var(--radius-sm)", fontWeight: 500,
              background: savedFlash ? "var(--green-bg)" : "var(--gold-muted)",
              color: savedFlash ? "var(--green)" : "var(--gold)",
              border: "1px solid " + (savedFlash ? "rgba(52,211,153,0.3)" : "var(--border-active)"),
              transition: "all 0.3s",
            }}>
              {savedFlash ? "Saved!" : "Save changes"}
            </button>
          </div>

          {Object.entries(PROVIDERS).map(([cat, providers]) => {
            const meta = CATEGORY_META[cat];
            return (
              <div key={cat} style={{ marginBottom: 26 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "var(--bg-elevated)", border: "1px solid var(--border)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "var(--text-tertiary)",
                  }}>
                    <Ic d={icons[meta.icon]} size={13} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{meta.label}</span>
                  <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 10, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Default:</span>
                    <select
                      value={getDefault(cat)}
                      onChange={(e) => setDefaults((p) => ({ ...p, [`default_${cat}`]: e.target.value }))}
                      style={{ fontSize: 12 }}
                    >
                      {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {providers.map((provider) => {
                    const isDefault = getDefault(cat) === provider.id;
                    const hasKey = provider.shared ? !!apiKeys["GEMINI_API_KEY"]?.has_key : !!apiKeys[provider.field]?.has_key;

                    return (
                      <div key={provider.id} style={{
                        background: isDefault ? "rgba(226,181,90,0.04)" : "var(--bg-card)",
                        border: isDefault ? "1px solid var(--border-active)" : "1px solid var(--border)",
                        borderRadius: "var(--radius-sm)", padding: "10px 14px",
                        transition: "all 0.2s",
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{
                              width: 7, height: 7, borderRadius: "50%",
                              background: hasKey ? "var(--green)" : "rgba(255,255,255,0.08)",
                              boxShadow: hasKey ? "0 0 6px rgba(52,211,153,0.3)" : "none",
                            }} />
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 500 }}>{provider.name}</div>
                              <div style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{provider.desc}</div>
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            {isDefault && (
                              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 8, background: "var(--gold-muted)", color: "var(--gold)", fontWeight: 500 }}>default</span>
                            )}
                            {!isDefault && (
                              <button onClick={() => setDefaults((p) => ({ ...p, [`default_${cat}`]: provider.id }))} style={{
                                fontSize: 10, padding: "2px 8px", borderRadius: 8,
                                background: "transparent", color: "var(--text-tertiary)",
                                border: "1px solid var(--border)",
                              }}>set default</button>
                            )}
                          </div>
                        </div>

                        {!provider.shared && (
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                            <div style={{ position: "relative", flex: 1 }}>
                              <input
                                type={showKeys[provider.field] ? "text" : "password"}
                                value={keyInputs[provider.field] !== undefined ? keyInputs[provider.field] : (apiKeys[provider.field]?.masked || "")}
                                onChange={(e) => setKeyInputs((p) => ({ ...p, [provider.field]: e.target.value }))}
                                onFocus={() => {
                                  if (keyInputs[provider.field] === undefined && apiKeys[provider.field]?.masked) {
                                    setKeyInputs((p) => ({ ...p, [provider.field]: "" }));
                                  }
                                }}
                                placeholder={provider.placeholder || "Enter API key..."}
                                style={{ fontFamily: "var(--font-mono)", fontSize: 12, paddingRight: 36 }}
                              />
                              <button
                                onClick={() => setShowKeys((p) => ({ ...p, [provider.field]: !p[provider.field] }))}
                                style={{
                                  position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
                                  background: "none", border: "none", padding: 0,
                                  color: "var(--text-tertiary)", display: "flex",
                                }}
                              >
                                <Ic d={showKeys[provider.field] ? icons.eyeOff : icons.eye} size={14} />
                              </button>
                            </div>
                          </div>
                        )}

                        {provider.shared && (
                          <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 6, fontStyle: "italic" }}>
                            Uses your Gemini API key (enter it once above)
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Cost estimate */}
          <Card style={{ padding: "14px 16px", marginTop: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Estimated monthly cost with current defaults</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {[
                ["Scripting", COST_ESTIMATES.llm[getDefault("llm")] || "—"],
                ["Video", COST_ESTIMATES.video[getDefault("video")] || "—"],
                ["Images", COST_ESTIMATES.image[getDefault("image")] || "—"],
                ["TTS", COST_ESTIMATES.tts[getDefault("tts")] || "—"],
              ].map(([l, v]) => (
                <div key={l} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{l}</div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "var(--gold)", marginTop: 3 }}>{v}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Danger zone */}
          <div style={{ marginTop: 24, padding: "12px 14px", borderRadius: "var(--radius-sm)", border: "1px solid rgba(248,113,113,0.15)" }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--red)", marginBottom: 4 }}>Local storage</div>
            <div style={{ fontSize: 12, color: "var(--text-tertiary)" }}>
              All keys are stored in a local SQLite database at <code style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>data/factory.db</code>. Nothing leaves your machine.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
