// The launch page (launch/, tools/build-launch.js): the folder it writes is whole.
//
//   P1  every file the page names is in the folder, the demo too, and it loads nothing from elsewhere
//   P2  every picture in launch/images is used, says that what it shows is made up when it shows a project, and is small enough to load
//   P3  its commands are the README's, and a folder with something else in it is left alone
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tempRoot } from "./helpers.js";
import { build } from "../tools/build-launch.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => fs.readFileSync(path.join(ROOT, name), "utf8");
const html = read("launch/index.html");
const named = [...html.matchAll(/<(\w+)\b[^>]*?\s(?:src|href|srcset)="([^"#]+)"/g)].map(([, tag, to]) => ({ tag, to }));

test("P1 every file the launch page names is in its folder, and nothing is loaded from elsewhere", (t) => {
  const dir = path.join(tempRoot(t), "launch");
  build(dir);
  build(dir); // an earlier build is replaced
  const styles = [...read("launch/launch.css").matchAll(/url\(([^)]+)\)/g)].map((m) => ({ tag: "css", to: m[1] }));
  assert.equal(styles.length, 2);
  for (const { tag, to } of [...named, ...styles]) {
    if (/^https:/.test(to)) assert.equal(tag, "a", `${to} is only a link`);
    else assert.ok(fs.existsSync(path.join(dir, to.endsWith("/") ? `${to}index.html` : to)), to);
  }
});

test("P2 every picture is used and small, and a picture of a project says that it is made up", () => {
  const used = named.map((n) => n.to);
  for (const f of fs.readdirSync(path.join(ROOT, "launch/images"))) {
    assert.ok(used.includes(`images/${f}`), `${f} is used`);
    assert.ok(fs.statSync(path.join(ROOT, "launch/images", f)).size < 300_000, `${f} is small`);
  }
  for (const [, src, alt] of html.matchAll(/<img class="shot[^"]*" src="([^"]+)"[^>]*alt="([^"]*)"/g)) assert.match(alt, /made up|^The same view/, src);
});

test("P3 the commands are the README's, and a folder with something else in it is left alone", (t) => {
  const readme = read("README.md").replace(/<!--[\s\S]*?-->/g, "");
  const commands = [...html.matchAll(/<pre[^>]*>([^<]+)<\/pre>/g)].flatMap((m) => m[1].replaceAll("&amp;", "&").split("\n"));
  assert.ok(commands.length >= 5);
  for (const c of commands) assert.ok(readme.includes(c), c);
  const dir = tempRoot(t);
  fs.writeFileSync(path.join(dir, "mine.txt"), "mine");
  assert.throws(() => build(dir), /something else in it/);
  assert.equal(fs.readFileSync(path.join(dir, "mine.txt"), "utf8"), "mine");
});
