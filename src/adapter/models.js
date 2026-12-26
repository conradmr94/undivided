// The models a person can choose from, made of what Claude Code reports (`supportedModels()`) and of the older ones it still runs but does not list.
//
//   offeredModels(list, { anthropic }) -> [{ id, label, efforts, resolves, older }]
//
// `id` is what is passed to Claude Code; `resolves` the full id it stands for, when that is known ("opus" -> "claude-opus-5-6"); `label` the name with its
// version ("Opus 5.6"). `older: true` puts a model behind "More models": the page's first list has only the newest of each family, by Claude Code's own
// names for them, so a new release comes to the front with an update of the Agent SDK and nothing here has to change.
//
// PINNED is only added on a connection that goes to Anthropic: a gateway or a cloud has ids of its own. It holds the models that were active, and offered to
// everyone, on 2026-12-26 (https://platform.claude.com/docs/en/about-claude/model-deprecations), with the efforts Claude Code takes for each
// (https://code.claude.com/docs/en/model-config). A plan or an organisation may not have all of them: Claude Code then says so in the session.
// One that is in Claude Code's list already is not added again, so the newest are here too: an organisation can hold "opus" at an earlier one.

const ALL = ["low", "medium", "high", "xhigh", "max"];
const NO_XHIGH = ["low", "medium", "high", "max"];
const PINNED = [
  ["claude-opus-5-6", ALL], ["claude-fable-5-2", ALL], ["claude-sonnet-5-6", ALL], ["claude-haiku-5-5", ALL],
  ["claude-opus-5-5", ALL], ["claude-opus-5", ALL], ["claude-opus-4-8", ALL], ["claude-opus-4-7", ALL], ["claude-opus-4-6", NO_XHIGH],
  ["claude-fable-5-1", ALL], ["claude-fable-5", ALL],
  ["claude-sonnet-5-5", ALL], ["claude-sonnet-5", ALL], ["claude-sonnet-4-6", NO_XHIGH],
  ["claude-haiku-4-5", []],
];
const NEWEST = new Set(["default", "opus", "fable", "sonnet", "haiku"]);

const plain = (id) => id.replace(/\[[^\]]*\]$/, "").replace(/-\d{8}$/, "");

/** "claude-opus-5-6" -> "Opus 5.6"; null for an id that is not of that form. */
function nameOf(id) {
  const m = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?$/.exec(plain(id ?? ""));
  if (!m) return null;
  return `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}${m[3] ? `.${m[3]}` : ""}${/\[1m\]$/i.test(id) ? " (1M context)" : ""}`;
}

export function offeredModels(list, { anthropic = false } = {}) {
  const rows = list.map((m) => {
    const resolves = typeof m.resolvedModel === "string" && m.resolvedModel ? m.resolvedModel : null;
    const wide = /\[1m\]$/i.test(m.value) && resolves && !/\[1m\]$/i.test(resolves) ? "[1m]" : "";
    const name = m.value === "default" ? "Default" : nameOf(resolves ? resolves + wide : m.value);
    return { id: m.value, label: name ?? m.displayName ?? m.value, efforts: m.supportedEffortLevels ?? [], resolves, older: !NEWEST.has(m.value) };
  });
  if (rows.every((m) => m.older)) for (const m of rows) m.older = false; // a list with none of the usual names is shown as it is
  if (!anthropic || !rows.some((m) => m.resolves)) return rows; // a list that does not say what its names run: one could be there twice
  const have = new Set(rows.filter((m) => m.id !== "default").flatMap((m) => [m.id, m.resolves]).filter(Boolean).map(plain));
  for (const [id, efforts] of PINNED) if (!have.has(id)) rows.push({ id, label: nameOf(id), efforts: [...efforts], resolves: id, older: true });
  return rows;
}
