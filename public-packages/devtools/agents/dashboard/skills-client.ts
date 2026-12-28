/** Browser behavior for the Skills page. The shared dashboard supplies request and navigation. */
export const skillInteractions = `
    let busy = false;
    const visibleChoices = () => all("article:not([hidden]) .skill-select");
    const selected = () => visibleChoices().filter(input => input.checked);

    function selectionState() {
      const choices = visibleChoices(), checked = selected();
      const selectAll = one("#select-skills");
      if (!selectAll) return;
      selectAll.checked = choices.length > 0 && checked.length === choices.length;
      selectAll.indeterminate = checked.length > 0 && checked.length < choices.length;
      selectAll.disabled = busy || !choices.length;
      one("#selected-count").textContent = checked.length + " selected";
      for (const input of all(".skill-select")) {
        input.disabled = busy;
        input.closest("article").dataset.selected = input.checked;
      }
      for (const button of all("[data-batch]")) {
        const action = button.dataset.batch;
        button.disabled = busy || !checked.some(input => action === "remove" ||
          (input.closest("article").dataset.enabled === "true") === (action === "disable"));
      }
      for (const button of all("article:not([data-locked=true]) .switch, .remove, .install-panel button")) button.disabled = busy;
    }

    function clearSelection() {
      for (const input of all(".skill-select")) input.checked = false;
      selectionState();
    }

    function confirmChanges(title, lines, label) {
      const dialog = one("#confirm-changes");
      const list = dialog.querySelector("ul");
      list.replaceChildren(...lines.map(text => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      }));
      dialog.querySelector("h2").textContent = title;
      dialog.querySelector(".confirm").textContent = label;
      dialog.querySelector(".confirm").onclick = () => dialog.close("accept");
      dialog.querySelector(".cancel").onclick = () => dialog.close("cancel");
      dialog.returnValue = "";
      dialog.showModal();
      return new Promise(resolve => dialog.addEventListener("close", () => resolve(dialog.returnValue === "accept"), { once: true }));
    }

    async function performSkillAction(action, ids) {
      if (busy || !ids.length) return;
      busy = true;
      area.setAttribute("aria-busy", "true");
      selectionState();
      try {
        let confirmation;
        if (action === "remove") {
          const preview = await request({ action: "remove-preview", ids });
          const lines = preview.results.map(row => row.name + " · " + row.scope + " · " + row.path + " · " + row.linkedClients + " linked clients");
          if (preview.results.some(row => row.scope === "User")) lines.push("User skills affect all projects.");
          if (!await confirmChanges("Permanently remove " + ids.length + " skill" + (ids.length === 1 ? "?" : "s?"), lines, "Remove permanently")) return;
          confirmation = preview.confirmation;
        }
        const data = await request({ action, confirmation, ids });
        notify(summarize(data.results));
        await load();
      } catch (error) {
        notify(error.message);
      } finally {
        busy = false;
        area.removeAttribute("aria-busy");
        selectionState();
      }
    }

    function summarize(results) {
      const counts = Object.create(null);
      for (const row of results) counts[row.status] = (counts[row.status] || 0) + 1;
      const details = results.filter(row => row.status === "failed" || row.status === "skipped")
        .map(row => row.name + (row.message ? " — " + row.message : ""));
      return Object.entries(counts).map(([state, count]) => count + " " + state).join(" · ") +
        (details.length ? ". " + details.join(". ") : "");
    }

    async function installFlow(previewRequest) {
      if (busy) return;
      const status = one("#install-status");
      busy = true;
      area.setAttribute("aria-busy", "true");
      selectionState();
      status.textContent = "Preparing install preview…";
      try {
        const { confirmation, preview } = await request(previewRequest);
        const shared = previewRequest.action === "shared-preview";
        const lines = shared
          ? preview.flatMap(row => [row.name, ...row.files.map(file => "  " + file)])
          : [preview.source, "Scope: " + (preview.scope === "global" ? "User · all projects" : "Project"),
             "Skills: " + preview.skills.join(", "), "Agents: " + preview.agents.join(", "),
             "Available: " + preview.available.join(", ")];
        status.textContent = "";
        if (!await confirmChanges("Install the selected skills?", lines, "Install")) {
          status.textContent = "Installation canceled.";
          return;
        }
        status.textContent = "Installing selected skills…";
        const data = await request({ action: shared ? "shared-install" : "external-install", confirmation });
        notify(summarize(data.results));
        await load();
      } catch (error) {
        status.textContent = error.message;
      } finally {
        busy = false;
        area.removeAttribute("aria-busy");
        selectionState();
      }
    }

    function initInstallPanel() {
      const external = one("#external-install"), find = one("#find-skills");
      const sourceField = external.elements.source, skillField = external.elements.skills;
      const scopeField = external.elements.scope, agentsField = external.elements.agents;
      const matches = one("#find-results");
      scopeField.onchange = () => {
        for (const option of agentsField.options) {
          option.disabled = scopeField.value === "global" && option.dataset.global !== "true";
          if (option.disabled) option.selected = false;
        }
      };
      one("#shared-install").onsubmit = event => {
        event.preventDefault();
        const names = new FormData(event.currentTarget).getAll("shared");
        if (!names.length) { one("#install-status").textContent = "Select at least one shared skill."; return; }
        installFlow({ action: "shared-preview", names });
      };
      external.onsubmit = event => {
        event.preventDefault();
        const skills = skillField.value.split(",").map(value => value.trim()).filter(Boolean);
        const agents = Array.from(agentsField.selectedOptions, option => option.value);
        installFlow({ action: "external-preview", agents, scope: scopeField.value, skills, source: sourceField.value.trim() });
      };
      find.onsubmit = async event => {
        event.preventDefault();
        if (busy) return;
        busy = true;
        selectionState();
        matches.textContent = "Searching the registry…";
        try {
          const owner = find.elements.owner.value.trim() || undefined;
          const data = await request({ action: "find", owner, query: find.elements.query.value.trim() });
          const buttons = data.matches.map(row => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = row.name + " · " + row.source;
            button.onclick = () => {
              sourceField.value = row.source;
              skillField.value = row.name;
              sourceField.focus();
            };
            return button;
          });
          matches.replaceChildren(...buttons);
          if (!buttons.length) matches.textContent = "No matching skills. Try another search or open skills.sh.";
        } catch (error) {
          matches.textContent = error.message;
        } finally {
          busy = false;
          selectionState();
        }
      };
    }

    function initSkills() {
      const sourceFilter = one("#source-filter");
      if (!Array.from(sourceFilter.options).some(option => option.value === source)) source = "";
      sourceFilter.value = source;
      sourceFilter.onchange = event => { source = event.target.value; clearSelection(); apply(); };
      initInstallPanel();
      one("#select-skills").onchange = e => {
        const choices = visibleChoices();
        for (const [index, input] of choices.entries()) input.checked = e.target.checked && index < 500;
        if (e.target.checked && choices.length > 500) notify("Selected the first 500 visible skills.");
        selectionState();
      };
      one("#clear-skills").onclick = clearSelection;
      for (const input of all(".skill-select")) input.onchange = () => {
        if (selected().length > 500) { input.checked = false; notify("Select at most 500 skills at once."); }
        selectionState();
      };
      for (const button of all("[data-batch]")) button.onclick = () => performSkillAction(button.dataset.batch, selected().map(input => input.value));
      for (const button of all(".remove")) button.onclick = () => performSkillAction("remove", [button.dataset.id]);
    }
`;
