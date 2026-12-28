# Undivided

**One thing in front of you, however many agents you run.**

Undivided is a calm interface for building with Claude Code, on your own computer, in your browser. It says in plain words what each agent is doing, and calls you only when one needs an answer.

[Install](#install) · [What it is like](#what-it-is-like) · [Guide](docs/guide.md) · [The practice behind it](docs/mindful-development.md)

![Waiting in Undivided after twelve minutes: one sentence says what the agent is doing, under it is the line the person wrote for themselves, and there is a light on a dark horizon. The agent and the project in the picture are made up.](docs/images/hero.webp)

<!-- LAUNCH: once the launch page is hosted (`node tools/build-launch.js <folder>` builds it, with the browser demo in demo/), put its address in the next line and take the line out of this comment.
[Try it in your browser](ADDRESS/demo/): made-up projects and a made-up agent. Nothing to install, and nothing is sent anywhere.
-->

## Why

You start a second agent to use the time the first one takes, and then a third. By the afternoon one has been waiting for an answer for twenty minutes, one is done and unread, and you are in another, trying to remember what you asked it.

Undivided is built for that afternoon. The agents can all run. One project has the window, the others wait in a list that says how each one stands, and nothing calls you for work that is merely finished. We call the way of working mindful development, and the [guide to it](docs/mindful-development.md) is useful with or without this app.

## What it is like

**See where everything stands.** Each project has a picture of its own, what was worked on there last, and whether it is running, done, or waiting for you.

![The page of projects: harbor-map wants to change slack.ts and is marked in a warm colour, tide-journal is running a command, and six quieter projects follow. The projects and the agent in the picture are made up.](docs/images/overview.webp)

**Look away while it works.** `Ctrl+,` leaves one sentence and a light on the horizon that rises as the minutes pass. The work comes back when the agent needs you or is done.

**Read, then answer.** You see what the agent wants to do, the exact command or diff, and what has not happened yet. Typing a message never answers a request.

![Answering in Undivided: the page says that the agent wants to change slack.ts, shows the lines that would go and the ones that would come, and says that nothing has changed yet. Allow and Deny stand under it. The agent and the project in the picture are made up.](docs/images/answer.webp)

**Leave a line, and find it again.** On the way out it says where things stand and keeps one line for next time. Come back hours later to that line, what you had asked, and how it ended.

<details>
<summary>A silent film of it, 35 seconds long. It starts to move when you open this.</summary>

The page itself, with the made-up projects and agent of `--demo`. Time is left out between the shots: the wait in the quiet view was twelve minutes. The film begins again at its end. Close this to put it away.

![A film in eleven shots. The list of projects: harbor-map and tide-journal are at work. In harbor-map, the agent is running a command. The quiet view, at the start and after three, six, nine and twelve minutes, with the light on the horizon a little higher each time. The agent wants to run a command, and the page shows it and says that it has not run yet. It is allowed, and the agent says what it did. On the way out a line is written for next time: "Look at three charts by eye". The list of projects again, with that line beside harbor-map. The agent and the projects in the film are made up.](docs/images/film.webp)

</details>

It comes in the dark and in daylight, with a choice of font, text size and spacing, and works from the keyboard alone. The design follows published work on attention and interruption where there is some. The [references](docs/references.md) name it, and list [what rests on no evidence](docs/references.md#what-rests-on-no-evidence).

## Install

You need Node.js 20 or newer, and either Claude Code signed in on this computer or an [API key](docs/guide.md#connections).

<!-- LAUNCH: once `undivided` is on npm, replace everything from here to the end marker with:
```bash
npm install -g undivided
```
-->
Undivided is not on npm yet. Until this page says it is, install it from source:

```bash
git clone https://github.com/conradmr94/undivided.git
cd undivided
npm install && npm link
```
<!-- LAUNCH: end marker -->

This takes about 480 MB on disk, most of it the copy of Claude Code that the Agent SDK brings with it.

Then start it. It opens your browser, and you can close the terminal:

```bash
undivided
```

To look around first, with made-up projects and a fake agent, and with nothing sent to Claude:

```bash
undivided --demo --port 4399
```

`undivided stop` stops it (add `--port 4399` for the demo). The [guide](docs/guide.md) has the rest.

## What it runs on

Your Claude Code login, as in the terminal. Or a key you add: Anthropic, OpenRouter, or another gateway that speaks Anthropic's format. Bedrock, Vertex AI and Foundry work as Claude Code is already set up for them. You choose, and the page says in words which one a session runs on. Undivided gives Claude Code one credential, and the one address it is for. [Connections](docs/guide.md#connections) says where keys are kept, and what this does not cover.

Your settings, hooks, MCP servers, skills and subagents work as they do in the terminal. A project that brings hooks or MCP servers of its own is asked about once, before any of them starts. Undivided changes what you see and leaves the agent's work alone.

## What it does not do

- No streaks, scores, focus timers, breathing exercises or quotes. No claim that it improves your focus or your health.
- No account, no telemetry, and no network calls of its own. Sessions go where Claude Code sends them. If you connect a session to claude.ai, Claude Code also stores that conversation there. That is off until you switch it on, one session at a time.
- It is not an orchestrator or an agent of its own. It is an interface to the one you have.

## Status

This is early software. What to know before you rely on it:

- It is developed and tested on Linux. We have not tested it on macOS or Windows. On Windows the terminal panel does not run commands, and `undivided stop` ends sessions without closing them cleanly.
- The OpenRouter connection is tested against a stand-in server. It has not been tried with a real key.
- [Continuing a session on claude.ai](docs/guide.md#continue-on-claudeai-beta) is a beta. It is tested with the real Claude Code against stand-in servers, and has not been tried with the real claude.ai.
- It has been tested in Chromium only, and not with a screen reader.
- It supports Claude Code only. Codex is on the roadmap, with no date.
- It listens on this computer alone unless you ask otherwise. Opening it to [other devices](docs/guide.md#using-undivided-from-another-device) uses plain HTTP, and the guide says what that risks.

## Taking part

[CONTRIBUTING.md](https://github.com/conradmr94/undivided/blob/HEAD/CONTRIBUTING.md) has how to run it and the rules the design holds to. Report security problems as [SECURITY.md](SECURITY.md) describes, not in an issue. What changed is in the [changelog](CHANGELOG.md).

## Licence

[Apache-2.0](LICENSE). The bundled fonts have their own licences, beside them in [web/mindfulness/fonts](web/mindfulness/fonts).
