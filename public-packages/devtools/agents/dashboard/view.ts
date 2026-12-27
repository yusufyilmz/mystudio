import type { Collection, Item } from "./inventory.ts";
import { money, type Report } from "./report.ts";
import { styles } from "./styles.ts";

export type Page = Collection | "ai-report";
const labels = { agents: "Agents", "ai-report": "AI report", skills: "Skills" };
const icons = {
  agents: "M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h4",
  "ai-report": "M4 20V10m6 10V4m6 16v-7m5 7H2",
  folder: "M2 5h8l2 3h10v12H2z",
  logo: "m5 6 6 6-6 6m8 0h6",
  refresh: "M20 5v6h-6m6 0a8 8 0 1 0-2 7",
  search: "M18 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 5 6",
  skills: "m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",
};
const icon = (key: keyof typeof icons) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const escapeCharacter = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

function card(item: Item, kind: Collection) {
  const { name, scope, sources, path, enabled, note, locked } = item;
  const action = enabled ? "Disable" : "Enable";
  const current = path + (enabled ? "" : ".devtools-disabled");
  return `<article data-enabled="${enabled}" data-scope="${scope}" class="${scope === "User" ? "user" : ""} ${enabled ? "" : "off"}">
    <div class="line"><span class="symbol">${icon(kind)}</span>
      <div class="tags"><span>${scope}</span><span>${sources.map(escapeCharacter).join(" · ")}</span></div>
    </div>
    <div><h3>${escapeCharacter(name)}</h3><p class="desc">${escapeCharacter(item.description)}</p></div>
    <code class="path">${escapeCharacter(current)}</code>
    ${note ? `<p class="note">${escapeCharacter(note)}</p>` : ""}
    <footer class="line"><button class="copy">Copy path</button>
    <button class="switch" role="switch" data-id="${item.id}" aria-label="${action} ${escapeCharacter(name)}" aria-checked="${enabled}" ${locked ? "disabled" : ""}>
      ${enabled ? "Enabled" : "Disabled"}<i></i>
    </button></footer>
  </article>`;
}

export function listView(kind: Collection, items: Item[]) {
  return `<h1>${labels[kind]}</h1>
    <p class="sub">${
      kind === "skills"
        ? "Local skill files for this folder. Linked copies share one switch."
        : "Codex instructions in load order. A shadowed file stays inactive until its override is disabled."
    }</p>
    <div class="tools">
      <div class="filters">${["All", "Enabled", "Disabled"]
        .map(
          (label, index) =>
            `<button data-filter="${["all", "true", "false"][index]}">${label} <span></span></button>`,
        )
        .join("")}</div>
      <div class="row"><label class="search">${icon("search")}<input type="search" aria-label="Search" placeholder="Search ${kind}"></label>
      <select aria-label="Scope"><option value="">All scopes</option>${[...new Set(items.map((item) => item.scope))].map((s) => `<option>${s}</option>`).join("")}</select></div>
    </div>
    <div class="grid">${items.map((item) => card(item, kind)).join("")}
    <p class="empty" hidden>No matching ${kind}. ${items.length ? "Try another search or filter." : "Check the selected folder."}</p></div>`;
}

const number = (n: number) => n.toLocaleString("en-US");
function metric(label: string, value: string) {
  return `<div class="panel"><small>${label}</small><strong>${value}</strong></div>`;
}
export function reportView(report: Report) {
  const { days, sessions, total, daily, models, latest, skipped } = report;
  const peak = Math.max(1, ...daily);
  const title = `<div class="line"><h1>AI report</h1><select aria-label="Period">${[1, 7, 30]
    .map(
      (n) =>
        `<option value="${n}" ${n === days ? "selected" : ""}>Last ${n === 1 ? "24 hours" : `${n} days`}</option>`,
    )
    .join("")}</select></div>
    <p class="sub">Local Claude Code and Codex usage in this folder and its descendants. ${skipped ? `${skipped} files or records skipped.` : ""}</p>`;
  if (!sessions)
    return `${title}<p class="empty">No matching usage in local logs for this period. Try a longer period or a parent folder.</p>`;
  return `${title}<div class="metrics">
      ${metric("Sessions", number(sessions))}
      ${metric("Total tokens", number(total.input + total.cached + total.writes + total.output))}
      ${metric("Cache reads", number(total.cached))}
      ${metric(total.unknown ? "Partial API estimate" : "Estimated API cost", money(total))}
    </div>
    <div class="grid">${latest
      .map(
        (row) => `<div class="panel">
      <h2>${row.provider} · ${escapeCharacter(row.model)}</h2>
      <small>Last seen ${new Date(row.time).toLocaleString()}</small>
      <strong>${number(row.context)} ${row.limit ? `/ ${number(row.limit)}` : "tokens"}</strong>
      ${row.limit ? `<progress value="${row.context}" max="${row.limit}" aria-label="Context used"></progress>` : ""}
      <small>Last turn context estimate · ${row.limit ? `${Math.round((row.context * 100) / row.limit)}% used` : "limit unknown"}</small>
    </div>`,
      )
      .join("")}</div>
    <div class="panel block"><h2>Token activity</h2>
      <div class="chart">${daily.map((n, i) => `<div class="bar" title="${days - i} days ago · ${number(n)} tokens" style="height:${(100 * n) / peak}%"></div>`).join("")}</div>
      <div class="line"><small>${days}d ago</small><small>Now</small></div>
    </div>
    <div class="panel block"><h2>Usage by model</h2>
    <table><thead><tr><th>Model</th><th>Fresh input</th><th>Cache read</th><th>Cache write</th><th>Output</th><th>API estimate</th></tr></thead>
    <tbody>${models.map((row) => `<tr><td>${escapeCharacter(row.name)}</td><td>${number(row.input)}</td><td>${number(row.cached)}</td><td>${number(row.writes)}</td><td>${number(row.output)}</td><td>${money(row)}</td></tr>`).join("")}</tbody></table>
    </div><p class="sub">${total.unknown} unpriced records excluded. Standard API rates in USD exclude tool fees and subscription billing. Context reflects the latest logged usage.</p>`;
}

export function shell(page: Page, nonce: string, days: number) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>MyStudio Devtools</title><style>${styles}</style></head>
    <body><aside><div class="brand"><span class="logo">${icon("logo")}</span>Devtools</div>
    <nav>${(["skills", "agents", "ai-report"] as const)
      .map((key) => `<button data-page="${key}">${icon(key)}${labels[key]}</button>`)
      .join("")}</nav>
    <div class="local"><span class="dot"></span>Local workspace</div></aside>
    <main><header class="line">${icon("folder")}<span></span><button id="refresh">${icon("refresh")} Refresh</button></header>
    <div class="wrap"></div></main><div role="status" id="notice" hidden></div>
    <script nonce="${nonce}">
    const one = selector => document.querySelector(selector);
    const all = selector => Array.from(document.querySelectorAll(selector));
    const area = one(".wrap"), notice = one("#notice");
    let page = "${page}", days = ${days}, filter = "all", query = "", scope = "", generation = 0, timer;
    const token = location.hash.slice(1) || sessionStorage.getItem("devtools");
    sessionStorage.setItem("devtools", token);
    history.replaceState(null, "", "/");
    function notify(message) {
      notice.textContent = message;
      notice.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => notice.hidden = true, 4500);
    }
    function apply() {
      const counts = { all: 0, true: 0, false: 0 };
      for (const card of all("article")) {
        const state = card.dataset.enabled;
        const match = (!scope || scope === card.dataset.scope) && ["h3", ".desc", ".path"].some(
          selector => card.querySelector(selector).textContent.toLowerCase().includes(query.toLowerCase()));
        if (match) { counts.all++; counts[state]++; }
        card.hidden = !match || (filter !== "all" && state !== filter);
      }
      one(".empty").hidden = counts[filter] > 0;
      for (const button of all("[data-filter]")) {
        button.setAttribute("aria-pressed", button.dataset.filter === filter);
        button.querySelector("span").textContent = counts[button.dataset.filter];
      }
    }
    async function request(values) {
      const res = await fetch("/", {method:"POST", headers:{"X-Devtools":token,"Content-Type":"application/json"},
        body: JSON.stringify({page, days, ...values})});
      if (!res.ok) throw new Error(res.status === 403 ? "Open the link printed in your terminal." : "Unable to update. Check permissions and refresh.");
      return res.json();
    }
    async function load() {
      const current = ++generation;
      for (const button of all("[data-page]")) button.setAttribute("aria-current", button.dataset.page === page);
      if (page === "ai-report") area.textContent = "Reading local usage…";
      try {
        const data = await request({});
        if (current !== generation) return;
        one("header span").textContent = data.cwd;
        area.innerHTML = data.html;
        if (page === "ai-report") {
          one("select").onchange = e => { days = Number(e.target.value); load(); };
          return;
        }
        one("input").value = query;
        one("input").oninput = e => { query = e.target.value; apply(); };
        if (!all("select option").some(option => option.value === scope)) scope = "";
        one("select").value = scope;
        one("select").onchange = e => { scope = e.target.value; apply(); };
        for (const button of all("[data-filter]")) button.onclick = () => { filter = button.dataset.filter; apply(); };
        for (const button of all(".copy")) button.onclick = async () => {
          try { await navigator.clipboard.writeText(button.closest("article").querySelector("code").textContent); notify("Path copied"); }
          catch { notify("Select the path and copy it manually."); }
        };
        for (const button of all(".switch")) button.onclick = async () => {
          const card = button.closest("article");
          const enabled = card.dataset.enabled === "false";
          const message = (enabled ? "Restore " : "Disable ") + card.querySelector("code").textContent +
            "? This renames the file for every linked tool and may change Git status." +
            (card.dataset.scope === "User" ? " This affects all projects." : "");
          if (!confirm(message)) return;
          button.disabled = true;
          try {
            await request({id:button.dataset.id, enabled});
            notify("File updated. Start a new AI session to pick up changes.");
            await load();
          } catch (error) { notify(error.message); button.disabled = false; }
        };
        apply();
      } catch (error) { if (current === generation) area.textContent = error.message; }
    }
    for (const button of all("[data-page]")) button.onclick = () => {
      page = button.dataset.page; query = scope = ""; filter = "all"; area.textContent = ""; load();
    };
    one("#refresh").onclick = load;
    load();
    </script></body></html>`;
}
