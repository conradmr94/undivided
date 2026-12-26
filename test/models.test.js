// The models offered: what the adapter makes of Claude Code's list, the names a session shows, and the picker with its "More models".
import test from "node:test";
import assert from "node:assert/strict";
import { offeredModels } from "../src/adapter/models.js";
import { goesToAnthropic } from "../src/connections.js";
import { modelName, resolveModelId } from "../web/kit/format.js";
import { initialState } from "../src/session/state.js";
import { mindful, live, settle } from "./mindful-page.js";

const ALL = ["low", "medium", "high", "xhigh", "max"];
const row = (value, resolvedModel, displayName = value) => ({ value, resolvedModel, displayName, description: "", supportedEffortLevels: ALL });
// As Claude Code 2.1.358 says it on a Claude login.
const LISTED = [row("default", "claude-opus-5-6", "Default (recommended)"), row("opus", "claude-opus-5-6", "Opus"), row("fable", "claude-fable-5-2", "Fable"), row("sonnet", "claude-sonnet-5-6", "Sonnet"), row("haiku", "claude-haiku-5-5", "Haiku")];

test("the first list has the newest models by their versions, and the older ones are apart, each once", () => {
  const models = offeredModels(LISTED, { anthropic: true });
  assert.deepEqual(models.filter((m) => !m.older).map((m) => [m.id, m.label]), [["default", "Default"], ["opus", "Opus 5.6"], ["fable", "Fable 5.2"], ["sonnet", "Sonnet 5.6"], ["haiku", "Haiku 5.5"]]);
  const older = models.filter((m) => m.older);
  assert.ok(older.some((m) => m.label === "Opus 5.5") && older.some((m) => m.label === "Haiku 4.5"));
  assert.ok(!older.some((m) => LISTED.some((l) => l.resolvedModel === m.id)), "a model that is in the first list is not among the older");
  assert.deepEqual(models.find((m) => m.id === "claude-opus-4-6").efforts, ["low", "medium", "high", "max"]);
  assert.deepEqual(models.find((m) => m.id === "claude-haiku-4-5").efforts, []);
});

test("an organisation that holds opus at an earlier version still has the newest, under More models", () => {
  const models = offeredModels([row("default", "claude-opus-5-5"), row("opus", "claude-opus-5-5")], { anthropic: true });
  assert.equal(models.find((m) => m.id === "opus").label, "Opus 5.5");
  assert.deepEqual(models.filter((m) => /^Opus 5\.[56]$/.test(m.label)).map((m) => [m.id, m.older]), [["opus", false], ["claude-opus-5-6", true]]);
});

test("what Claude Code lists beyond the newest goes behind More models, and other lists stay as they are", () => {
  const wide = offeredModels([...LISTED, row("claude-opus-4-8", "claude-opus-4-8"), row("sonnet[1m]", "claude-sonnet-4-6")], { anthropic: true });
  assert.equal(wide.filter((m) => m.label === "Opus 4.8").length, 1);
  assert.deepEqual([wide.find((m) => m.id === "sonnet[1m]").label, wide.find((m) => m.id === "sonnet[1m]").older], ["Sonnet 4.6 (1M context)", true]);
  assert.ok(!offeredModels(LISTED).some((m) => m.older), "a gateway or a cloud: no ids of Anthropic's are added");
  assert.deepEqual(offeredModels([{ value: "maker/x", displayName: "X" }], { anthropic: true }), [{ id: "maker/x", label: "X", efforts: [], resolves: null, older: false }]);
  assert.deepEqual(offeredModels([], { anthropic: true }), []);
});

test("the older models are for what goes to Anthropic itself", () => {
  const login = { kind: "login" };
  assert.equal(goesToAnthropic(login, {}), true);
  assert.equal(goesToAnthropic({ kind: "anthropic" }, {}), true);
  assert.equal(goesToAnthropic(login, { ANTHROPIC_BASE_URL: "https://api.anthropic.com" }), true);
  assert.equal(goesToAnthropic(login, {}, { env: { ANTHROPIC_BASE_URL: "https://g.example" } }), false);
  assert.equal(goesToAnthropic(login, { CLAUDE_CODE_USE_BEDROCK: "1" }), false);
  for (const kind of ["gateway", "openrouter", "cloud"]) assert.equal(goesToAnthropic({ kind }, {}), false);
});

test("a session's model has its own version's name", () => {
  const models = offeredModels(LISTED, { anthropic: true });
  assert.equal(resolveModelId("claude-opus-5-6", models), "opus", "not the entry for the default");
  assert.equal(modelName("claude-fable-5-2", models), "Fable 5.2");
  assert.equal(modelName("claude-opus-4-6", models), "Opus 4.6");
  assert.equal(modelName("claude-haiku-4-5-20251001", models), "Haiku 4.5");
  assert.equal(modelName("claude-opus-4-5-20251101", models), "claude-opus-4-5-20251101", "one that is not listed is not taken for the newest");
});

test("in a session: More models opens the older ones and a box for an id, and changes nothing until one is chosen", async (t) => {
  const w = await mindful(t, { search: "?s=LA", sessions: [live("LA", "/work/alpha")], states: { LA: { ...initialState({ id: "LA", cwd: "/work/alpha", mode: "default", model: "opus" }), phase: "finished" } } });
  await w.clock(200);
  w.$("tray-toggle").click();
  const sent = () => w.posts.filter((p) => p.url === "/api/sessions/LA/model").map((p) => p.body.model);
  const more = async () => {
    w.$("model").value = "more models";
    w.$("model").dispatchEvent({ type: "change", bubbles: true });
    await settle();
  };
  const options = () => w.$("model").children.map((o) => o.textContent);
  assert.deepEqual(options(), ["Haiku (fake)", "Sonnet (fake)", "Opus (fake)", "More models"]);
  await more();
  assert.deepEqual([w.$("model-more").hidden, w.$("model").value, sent()], [false, "opus", []]);
  await w.press("Escape");
  assert.deepEqual([w.$("model-more").hidden, w.$("tray").hidden, w.doc.activeElement], [true, false, w.$("model")], "Esc closes this part only");
  await more();
  w.$("model-more").querySelectorAll("button").find((b) => b.textContent === "Opus 4.6 (fake)").click();
  await settle();
  assert.deepEqual([sent(), w.$("model").value, w.$("model-more").hidden], [["claude-opus-4-6"], "claude-opus-4-6", true]);
  assert.ok(options().includes("Opus 4.6 (fake)"));
  await more();
  w.$("model-id").value = " claude-new-9 ";
  await w.press("Enter", {}, w.$("model-id"));
  await settle();
  assert.deepEqual(sent(), ["claude-opus-4-6", "claude-new-9"]);
});
