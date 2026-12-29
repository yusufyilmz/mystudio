const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { JSDOM } = require("jsdom");

const selection = { count: 1, label: "Navigation <i>CTA</i>", type: "selection", version: "7.0.0" };
const result = {
  code: "export function Header() { return <Button>Save</Button> }",
  components: ["Button"],
  count: 12,
  name: "Header",
  tokens: [{ css: "--primary", mode: "Light", name: "Primary", value: "#123456" }],
  type: "result",
  warnings: ["Review <script>Tag</script>"],
};

function openPanel(t, propsKit = false) {
  const sent = [];
  const copied = [];
  const files = [];
  const { window } = new JSDOM(readFileSync(join(__dirname, "ui.html"), "utf8"), {
    beforeParse(w) {
      w.postMessage = ({ pluginMessage }) => sent.push(pluginMessage);
      Object.defineProperty(w.navigator, "clipboard", {
        value: { writeText: async (code) => copied.push(code) },
      });
      w.HTMLAnchorElement.prototype.click = function download() {
        files.push(this.download);
      };
      w.URL.createObjectURL = () => "blob:snippet";
      w.URL.revokeObjectURL = () => {};
      if (propsKit) {
        w.customElements.define("fig-button", class extends w.HTMLElement {});
        w.customElements.define(
          "fig-input-text",
          class extends w.HTMLElement {
            connectedCallback() {
              this.value = this.getAttribute("value");
            }
          },
        );
      }
    },
    runScripts: "dangerously",
  });
  t.after(() => window.close());
  const get = (id) => window.document.getElementById(id);
  const click = (id) => get(id).click();
  const reply = (message) => {
    const pluginMessage = { channel: sent[0].channel, ...message };
    const source = window.document.createElement("iframe");
    window.document.body.appendChild(source);
    window.dispatchEvent(
      new window.MessageEvent("message", { data: { pluginMessage }, source: source.contentWindow }),
    );
    source.remove();
  };
  const rename = (name) => {
    get("name").value = name;
    get("name").dispatchEvent(new window.Event("input"));
  };
  return { click, copied, files, get, rename, reply, sent };
}

test("local controls validate the selection and name before starting one run", (t) => {
  const { get, click, sent, reply, rename } = openPanel(t);
  assert.equal(sent[0].type, "ready");
  assert.ok(sent[0].channel);
  reply({ ...selection, channel: "another panel" });
  assert.ok(get("generate").disabled);
  assert.equal(get("name").localName, "input");
  assert.equal(get("name").value, "GeneratedView");
  for (const count of [0, 51]) {
    reply({ ...selection, count });
    assert.ok(get("generate").disabled);
    click("generate");
  }
  reply(selection);
  assert.equal(get("selection").textContent, selection.label);
  assert.equal(get("selection").querySelector("i"), null);
  assert.match(get("version").textContent, /7\.0\.0/);
  rename("../Bad");
  click("generate");
  rename("A".repeat(81));
  click("generate");
  assert.equal(sent.length, 1);
  rename("Header");
  click("generate");
  click("generate");
  assert.equal(sent.length, 2);
  assert.equal(sent[1].type, "generate");
  assert.equal(sent[1].channel, sent[0].channel);
  assert.equal(sent[1].name, "Header");
  reply({ count: 27, type: "progress" });
  assert.match(get("status").textContent, /27/);
  reply({ message: "Too many layers", type: "error" });
  assert.match(get("status").textContent, /Too many layers/);
  assert.ok(get("copy").disabled);
  assert.equal(get("generate").disabled, false);
});

test("PropsKit panel safely previews TSX, variables and review notes and exports exact output", async (t) => {
  const { get, click, reply, rename, copied, files } = openPanel(t, true);
  assert.equal(get("generate").localName, "fig-button");
  assert.equal(get("name").value, "GeneratedView");
  reply(selection);
  rename("Header");
  click("generate");
  reply(result);
  assert.equal(get("code").textContent, result.code);
  assert.equal(get("code").querySelector("button"), null);
  click("tokensTab");
  assert.equal(get("tokens").hidden, false);
  for (const value of Object.values(result.tokens[0])) {
    assert.ok(get("tokens").textContent.includes(value));
  }
  click("reviewTab");
  assert.equal(get("review").hidden, false);
  assert.match(get("review").textContent, /Button/);
  assert.match(get("review").textContent, /<script>Tag/);
  assert.equal(get("review").querySelector("script"), null);
  click("copy");
  await Promise.resolve();
  click("download");
  assert.deepEqual(copied, [result.code]);
  assert.deepEqual(files, ["Header.tsx"]);
  rename("Updated");
  assert.ok(get("copy").hasAttribute("disabled"));
  assert.equal(get("code").textContent, "");
});

test("a new selection clears the previous output and ignores late replies", (t) => {
  const { get, click, reply, rename, files } = openPanel(t);
  reply(selection);
  rename("Header");
  click("generate");
  reply(result);
  reply({ ...selection, label: "Page" });
  assert.ok(get("download").disabled);
  assert.equal(get("code").textContent, "");
  click("generate");
  reply({ ...selection, count: 0 });
  reply(result);
  click("download");
  assert.equal(files.length, 0);
  assert.ok(get("generate").disabled);
  assert.ok(get("copy").disabled);
});
