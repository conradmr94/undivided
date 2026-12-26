// The kit's (web/kit/): choosing a model, in a session and before one. The select has the newest models and "More models"; that opens a part of its
// own with the older ones, and a box for one by its id. A model chosen there stands in the select from then on, by its name.
//
//   const picker = createModelPicker({ select, more, choose, opened? })
//        select, more     the elements the theme placed: a <select>, and an empty element for what "More models" opens
//        choose(id)       a model was chosen. The caller says what is in effect now with fill().
//   picker.fill({ models, value, blank?, unknown?, disabled? })
//        models           the capabilities' own: [{ id, label, older? }]      blank: the words of an entry for no choice (its value is "")
//        value            the one in effect; "" with `unknown` for one that is not known yet, which is said in those words
//   picker.value          the one in effect, or chosen since        picker.typed   whether it was typed by its id
//   picker.commit()       takes an id that is typed in the box and was not pressed for yet
//   picker.forget()       the next fill() draws again whatever it is given (a choice was refused)
import { el } from "./dom.js";

const MORE = "more models"; // no model's id: an id has no space
export const ID_WORDS = "The id as the connection knows it. Claude Code does not support models other than Claude through a gateway: they may fail or behave oddly.";

export function createModelPicker({ select, more, choose, opened = () => {} }) {
  let value = "";
  let typed = false;
  let drawn = null;

  const list = el("ul", { class: "modellist" });
  const box = el("input", { id: `${select.id}-id`, type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: false, placeholder: "Another model, by its id" });
  box.setAttribute("aria-label", "Another model, by its id");
  box.setAttribute("aria-describedby", `${select.id}-id-say`);
  const use = el("button", { type: "button", text: "Use this id" });
  const close = el("button", { type: "button", text: "Close" });
  more.append(list, el("div", { class: "row" }, box, use, close), el("p", { id: `${select.id}-id-say`, class: "hint", text: ID_WORDS }));
  more.setAttribute("role", "group");
  more.setAttribute("aria-label", "More models");

  function shut(back) {
    if (more.hidden) return;
    more.hidden = true;
    box.value = "";
    if (back) select.focus();
  }
  function take(id, byId) {
    value = id;
    typed = byId;
    if (drawn) draw(drawn);
    shut(true);
    choose(id);
  }
  /** Takes what is typed. False when nothing is. */
  function commit() {
    const id = more.hidden ? "" : box.value.trim();
    if (!id) return false;
    take(id, !drawn?.models.some((m) => m.id === id));
    return true;
  }

  function draw(next) {
    drawn = next;
    const { models, blank, unknown, disabled } = next;
    const main = models.filter((m) => !m.older);
    const older = models.filter((m) => m.older);
    const name = (m) => m.label || m.id;
    select.textContent = "";
    if (blank) select.append(el("option", { value: "", text: blank }));
    else if (!value && unknown) select.append(el("option", { value: "", text: unknown, disabled: true }));
    for (const m of main) select.append(el("option", { value: m.id, text: name(m) }));
    if (value && !main.some((m) => m.id === value)) select.append(el("option", { value, text: name(older.find((m) => m.id === value) ?? { id: value }) }));
    select.append(el("option", { value: MORE, text: "More models" }));
    select.value = value;
    select.disabled = Boolean(disabled);
    if (disabled) shut(false);
    const at = [...list.querySelectorAll("button")].indexOf(document.activeElement);
    list.textContent = "";
    list.hidden = !older.length;
    for (const m of older) {
      const b = el("button", { type: "button", text: name(m), title: m.id });
      b.setAttribute("aria-pressed", String(m.id === value));
      b.addEventListener("click", () => take(m.id, false));
      list.append(el("li", {}, b));
    }
    if (at >= 0) list.querySelectorAll("button")[at]?.focus();
  }

  select.addEventListener("change", () => {
    if (select.value !== MORE) {
      shut(false);
      value = select.value;
      typed = false;
      draw(drawn);
      return void choose(value);
    }
    select.value = value; // what is in effect stays until another is chosen
    more.hidden = false;
    const first = () => (list.querySelector("button") ?? box).focus({ preventScroll: true });
    first();
    setTimeout(() => !more.hidden && document.activeElement === select && first(), 0); // a list the page draws takes the cursor back as it closes
    opened();
  });
  select.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || more.hidden) return;
    shut(true);
    e.preventDefault();
    e.stopPropagation();
  });
  use.addEventListener("click", () => commit() || box.focus());
  close.addEventListener("click", () => shut(true));
  more.addEventListener("keydown", (e) => {
    if (e.key === "Escape") shut(true);
    else if (e.key !== "Enter" || e.target !== box || e.isComposing) return;
    else commit();
    e.preventDefault();
    e.stopPropagation();
  });

  let sig = null;
  return {
    fill({ models, value: now, blank = null, unknown = null, disabled = false }) {
      const next = JSON.stringify([models, now, blank, unknown, disabled]);
      if (sig === next) return;
      sig = next;
      if (now !== value) typed = false;
      value = now ?? "";
      draw({ models, blank, unknown, disabled });
    },
    get value() {
      return value;
    },
    get typed() {
      return typed;
    },
    commit,
    forget() {
      sig = null;
    },
  };
}
