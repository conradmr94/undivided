// The launch page: writes a plain folder that any static file server can serve, at any address.
//
//   node tools/build-launch.js <out>
//
// What is in it:
//   index.html, launch.css, launch.js, images/   launch/, as it is in the repository
//   fonts/                                       the two fonts it uses, with their licences, from the app
//   demo/                                        "Try it in your browser" (tools/build-site.js)
//
// <out> is made, or replaced when it is an earlier build. A folder with anything else in it is refused. test/launch.test.js builds it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as buildDemo } from "./build-site.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FONTS = ["Lexend-Variable.ttf", "Lexend-OFL.txt", "Literata-Variable.woff2", "Literata-OFL.txt"];

export function build(dir) {
  const there = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  if (there.length && !(there.includes(".nojekyll") && there.includes("launch.css"))) throw new Error(`${dir} has something else in it. Name a new or an empty folder.`);
  for (const name of there) if (name !== ".git") fs.rmSync(path.join(dir, name), { recursive: true });
  fs.cpSync(path.join(ROOT, "launch"), dir, { recursive: true });
  fs.mkdirSync(path.join(dir, "fonts"));
  for (const name of FONTS) fs.copyFileSync(path.join(ROOT, "web/mindfulness/fonts", name), path.join(dir, "fonts", name));
  fs.writeFileSync(path.join(dir, ".nojekyll"), ""); // GitHub Pages then serves the files as they are
  buildDemo(path.join(dir, "demo"));
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = process.argv[2];
  try {
    if (!out) throw new Error("usage: node tools/build-launch.js <out>");
    build(path.resolve(out));
    process.stdout.write(`The launch page is in ${path.resolve(out)}\n`);
  } catch (e) {
    process.stderr.write(`${e.message}\n`);
    process.exitCode = 1;
  }
}
