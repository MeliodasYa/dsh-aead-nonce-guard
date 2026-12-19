/**
 * dsh-aead-nonce-guard — Browser UI (Apple HIG AEAD Nonce Guard Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-aead-nonce-guard",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-aead-nonce-guard-panel";
    const SIDE_ID = "dsh-aead-nonce-guard-side";
    const API_BASE = "/dsh-aead-nonce-guard/api";
    const STYLE_ID = "dsh-aead-nonce-guard-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "AEAD Nonce Guard",
        "subtitle": "Static/Zero IV · No setAuthTag() · Truncated <16B Tag · No getAuthTag() · Missing AAD",
        "auditTab": "AEAD Flaws",
        "guardTab": "Seal/Open Gen",
        "hits": "AEAD Flaws",
        "scanBtn": "Audit AEAD Crypto",
        "genBtn": "Generate Safe AEAD",
        "noScan": "Click Audit AEAD Crypto to prevent catastrophic GCM nonce reuse and forged tags.",
        "cleanMsg": "AEAD sealing uses fresh CSPRNG nonces, full 16B tags, and mandatory AAD binding."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "AEAD Nonce Guard 认证加密防线",
        "subtitle": "固定/归零 Nonce · 解密漏验 Tag · 截短 Tag<16B · 加密漏取 Tag · 缺 AAD 绑定",
        "auditTab": "加密缺陷",
        "guardTab": "防误用封装生成",
        "hits": "AEAD 隐患",
        "scanBtn": "审计认证加密",
        "genBtn": "生成安全 AEAD 封装",
        "noScan": "点击「审计认证加密」，杜绝 GCM Nonce 复用泄密与跨租户密文挪用攻击。",
        "cleanMsg": "每次加密随机生成 96-bit Nonce、强制 16B 完整认证标签并校验 AAD 上下文！"
      }
    };

    const CSS = `
.ae-root { --ae-bg:#f5f5f7; --ae-surface:#ffffff; --ae-glass:rgba(255,255,255,0.78); --ae-fill:rgba(118,118,128,0.12); --ae-border:rgba(60,60,67,0.12); --ae-text:#1d1d1f; --ae-text-2:rgba(29,29,31,0.68); --ae-blue:#0071e3; --ae-green:#248a3d; --ae-red:#d70015; --ae-red-tint:rgba(255,59,48,0.14); --ae-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --ae-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--ae-font); color:var(--ae-text); background:var(--ae-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .ae-root,[data-theme="dark"] .ae-root,[data-color-mode="dark"] .ae-root { --ae-bg:#000000; --ae-surface:#1c1c1e; --ae-glass:rgba(28,28,30,0.78); --ae-fill:rgba(118,118,128,0.24); --ae-border:rgba(255,255,255,0.12); --ae-text:#f5f5f7; --ae-text-2:rgba(245,245,247,0.70); --ae-blue:#0a84ff; --ae-green:#30d158; --ae-red:#ff453a; --ae-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .ae-root { --ae-bg:#000000; --ae-surface:#1c1c1e; --ae-glass:rgba(28,28,30,0.78); --ae-fill:rgba(118,118,128,0.24); --ae-border:rgba(255,255,255,0.12); --ae-text:#f5f5f7; --ae-text-2:rgba(245,245,247,0.70); --ae-blue:#0a84ff; --ae-green:#30d158; --ae-red:#ff453a; --ae-red-tint:rgba(255,69,58,0.18); } }
.ae-num { font-variant-numeric:tabular-nums; }
.ae-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--ae-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--ae-border); flex-wrap:wrap; }
.ae-seg { display:inline-flex; padding:2px; gap:2px; background:var(--ae-fill); border-radius:10px; }
.ae-seg button { border:0; background:transparent; color:var(--ae-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.ae-seg button[aria-selected="true"] { background:var(--ae-surface); color:var(--ae-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.ae-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--ae-fill); color:var(--ae-text); }
.ae-btn-primary { background:var(--ae-blue); color:#fff; }
.ae-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.ae-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.ae-card { background:var(--ae-surface); border:1px solid var(--ae-border); border-radius:14px; padding:13px 15px; }
.ae-kpi-label { font-size:11px; color:var(--ae-text-2); font-weight:500; }
.ae-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.ae-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--ae-border); background:var(--ae-fill); cursor:pointer; }
.ae-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.ae-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--ae-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--ae-text); font-family:var(--ae-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M12 3L20 7L20 12L12 21L4 12L4 7L12 3M9 11L15 11L15 16L9 16L9 11" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "ae-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("algorithm=aes-256-gcm nonceBytes=12 tagBytes=16");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "ae-root" },
        h("div", { className: "ae-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--ae-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "ae-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "ae-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "ae-btn ae-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "ae-body" },
          h("div", { className: "ae-bento ae-num" },
            h("div", { className: "ae-card" }, h("div", { className: "ae-kpi-label" }, t.filesScanned), h("div", { className: "ae-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "ae-card" }, h("div", { className: "ae-kpi-label" }, t.hits), h("div", { className: "ae-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--ae-red)" : "var(--ae-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "ae-card" }, h("div", { className: "ae-kpi-label" }, t.critical), h("div", { className: "ae-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--ae-red)" : "var(--ae-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "ae-card" }, h("div", { className: "ae-kpi-label" }, t.liveAlerts), h("div", { className: "ae-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "ae-card", style: { color: "var(--ae-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "ae-card", style: { color: "var(--ae-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "ae-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--ae-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "ae-badge", style: { background: "var(--ae-red-tint)", color: "var(--ae-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--ae-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--ae-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "ae-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "ae-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "ae-btn ae-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--ae-mono)", fontSize: 11.5, background: "var(--ae-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "ae-pill ae-num", onClick, title: "Open AEAD Nonce Guard" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `AEAD · ${c} flaws` : "AEAD · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 156, label: () => "AEAD Nonce Guard" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "AEAD Nonce Guard",
          guide: [{ id: "aeguide", order: 146, title: () => "AEAD Nonce Guard", description: () => "AES-GCM / ChaCha20-Poly1305 Misuse Auditor" }],
        }), "dsh-aead-nonce-guard: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-aead-nonce-guard-hdr", order: 128 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
