import { join } from "node:path";

import { sharedSkills } from "../skills/install.ts";
import { type EnrichedSkill, sourceLabel } from "../skills/registry.ts";
import type { providerAgents } from "../skills/registry-install.ts";
import type { Item } from "./inventory.ts";

export const escapeCharacter = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function skillMetadata(item: Item) {
  const skill = item as Partial<EnrichedSkill>;
  return {
    agents: skill.agents ?? [],
    key: skill.sourceKey ?? "unknown",
  };
}

export function sourceFilter(items: Item[]) {
  const keys = [...new Set(items.map((item) => skillMetadata(item).key))].sort();
  return `<select aria-label="Source / Repository" id="source-filter"><option value="">All sources</option>${keys
    .map(
      (key) =>
        `<option value="${escapeCharacter(key)}">${escapeCharacter(sourceLabel(key))}</option>`,
    )
    .join("")}</select>`;
}

export function skillMetadataLines(item: Item) {
  const { agents, key } = skillMetadata(item);
  return `<div class="skill-meta">
    <p class="source-line"><span>Source</span> <strong>${escapeCharacter(sourceLabel(key))}</strong></p>
    <div class="agent-tags"><span>Installed for</span>${
      agents.length
        ? agents
            .map((agent) => `<span class="agent-badge">${escapeCharacter(agent)}</span>`)
            .join("")
        : '<span class="agent-badge">Agents unknown</span>'
    }</div>
  </div>`;
}

export function installPanel(items: Item[], agents: ReturnType<typeof providerAgents>) {
  const skills = Object.keys(sharedSkills)
    .map((name) => {
      const row = items.find(
        (item) =>
          item.scope === "Project" &&
          item.path.endsWith(join(".agents", "skills", name, "SKILL.md")),
      );
      const state = !row
        ? "Available"
        : row.locked
          ? "Read-only"
          : row.enabled
            ? "Installed"
            : "Disabled";
      return `<label class="shared-item"><input type="checkbox" name="shared" value="${name}" ${row?.locked || row?.enabled === false ? "disabled" : ""}>
      <span>${name}</span><small>${state}</small></label>`;
    })
    .join("");
  return `<details class="install-panel panel">
    <summary>Find &amp; Install</summary>
    <div class="install-grid">
      <section>
        <h2>MyStudio shared skills</h2>
        <form id="shared-install">
          <div class="shared-items">${skills}</div>
          <button type="submit" class="install-action">Preview shared install</button>
        </form>
      </section>
      <section>
        <h2>External skills</h2>
        <form id="find-skills">
          <label>Search the registry<input type="search" name="query" required maxlength="100"></label>
          <label>GitHub owner (optional)<input name="owner" maxlength="39"></label>
          <div class="row find-actions"><button type="submit" class="install-action">Find skills</button>
            <a href="https://skills.sh/" target="_blank" rel="noopener noreferrer">Open skills.sh</a></div>
        </form>
        <div id="find-results" aria-live="polite"></div>
        <form id="external-install">
          <label>Source repository<input name="source" placeholder="owner/repository" required maxlength="500"></label>
          <label>Exact skill names<input name="skills" placeholder="Separate names with commas" required maxlength="1000"></label>
          <label>Install scope<select name="scope"><option value="project">Project</option><option value="global">User</option></select></label>
          <label>Target agents<select name="agents" multiple size="4" required>${agents
            .map(
              ({ id, name, global }) =>
                `<option value="${escapeCharacter(id)}" data-global="${global}" ${id === "universal" ? "selected" : ""}>${escapeCharacter(name)}</option>`,
            )
            .join("")}</select></label>
          <button type="submit" class="install-action">Preview external install</button>
        </form>
      </section>
    </div>
    <p id="install-status" role="status"></p>
  </details>`;
}
