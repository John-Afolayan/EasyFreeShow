# EasyFreeShow

An EasyWorship-flavoured fork of [FreeShow](https://github.com/ChurchApps/FreeShow).

FreeShow is excellent, but it breaks one piece of muscle memory that matters a lot when you are
running a live service: **a single click on a slide puts it on the screen immediately.** In
EasyWorship you double-click to go live, so a stray click can never put the wrong song up
mid-sermon.

This fork adds an opt-in **EasyWorship mode** that closes that gap and several others, while
keeping the diff against upstream small enough to rebase onto new FreeShow releases cheaply.

> Licence: GPL-3.0, unchanged from upstream. FreeShow is © ChurchApps / Live Church Solutions.

---

## Turning it on

**Settings → General → EasyWorship mode.**

The master switch is **off by default**. With it off, this build behaves exactly like stock
FreeShow — that is deliberate, so you can install it and decide feature by feature. Every
sub-feature below has its own toggle underneath.

---

## What changes

### 1. Double-click to go live

The headline change, and the one you asked for.

| Situation | Single click | Double click |
|---|---|---|
| The song in the slide grid **is already on the output** | changes slide, exactly as stock FreeShow | same |
| The song is **not** on the output, or the output is empty | moves the preview cursor only — **nothing reaches the screen** | sends it live |

The rule is *"double-click to change songs, single click to change verses."* Switching verse
during a song has to stay one click — that is the part you do under pressure. Putting a
*different* song up is the part where a misclick is embarrassing, so that takes two.

This also covers **Focus Mode**, where several songs' slides are on screen at once. Focus Mode
reuses the same `Slides.svelte` component, so it is protected automatically — and it is where
the protection matters most.

Notes:
- A song that you cleared with `Esc` / `F2` still counts as "the current song", so getting it
  back does not need a double click.
- `Ctrl`/`Shift`-click keep their existing multi-select meaning and never project.
- Nothing changes for media, overlays, effects, audio, scripture or the project list. The
  project list and scripture panel are already double-click-to-go-live in stock FreeShow.

### 2. Black and Logo

Two toggle buttons in the Clear bar, plus `Ctrl+B` and `Ctrl+L`.

- **Black** covers the output with opaque black. Press again to restore. Nothing is cleared, so
  the slide, background and overlays all come back exactly as they were.
- **Logo** covers the output with your logo image. It uses the image set in
  Settings → General → EasyWorship mode → *Logo image*; if you leave that empty it falls back
  to the **output style's background image**, which is how FreeShow already does logos.

Both work on every active output and mirror into the preview panel.

### 3. EasyWorship keyboard layout

| Key | EasyFreeShow | Stock FreeShow |
|---|---|---|
| `Ctrl+B` | black on/off | — |
| `Ctrl+L` | logo on/off | toggle output lock |
| `Ctrl+C` | clear slide text | copy |
| `Ctrl+Space` | swap control window and live output between monitors | — |
| `↑` / `↓` | previous / next slide | — |
| `←` / `→` | previous / next project (schedule) item | previous / next slide |

Safety rails, because these overlap with things you actually need:

- Nothing is intercepted while you are typing in a text box or the slide editor.
- `Ctrl+C` only clears when **nothing is selected** — select slides and `Ctrl+C` still copies
  them.
- The arrow remap stands down while you have items selected in the editor or on the stage,
  where arrows nudge items around.
- All of it is inert with EasyWorship mode off, so `Ctrl+L` still locks the output and `Ctrl+C`
  still copies.

FreeShow's own controls are untouched: `F1`–`F5` and `Esc` still clear, `Space` / `PageDown`
still advance, `Home` / `End` still jump to first / last slide.

### 4. Independent preview stepper

EasyWorship's Preview pane lets you look ahead through a song without touching the screen.
FreeShow has no equivalent — its slide grid *is* the live control.

Click a slide (single click, so it does not go live) and a preview strip appears above the Clear
bar showing that slide, a `3 / 12` counter, forward/back buttons and **Go Live**. Stepping moves
the preview only. The output does not change until you press Go Live or double-click in the grid.

The dashed outline in the slide grid shows where the preview cursor is; the solid outline is
still what is actually live.

---

## What was deliberately left out

These EasyWorship behaviours are missing from FreeShow and are **not** implemented here. Each
one is listed so the decision is a decision, not an oversight.

| EasyWorship behaviour | Why not | Rough cost to add |
|---|---|---|
| `PageDown` = *Go Live* (send the selection live) | In FreeShow `PageDown` advances the live output, which is muscle memory for FreeShow-native operators and for presenter remotes. Remapping it would break clicker workflows. The Go Live button and double-click cover the need. | Small — one branch in `easyworship/keys.ts`. |
| `V`+Enter / `C2`+Enter / `7`+Enter slide targeting | FreeShow already has slide-number jump (`Settings → General → Slide number keys`), first-letter jump (`Auto shortcut first letter`) and per-group shortcut keys, which together cover most of it. The numbered form (`V2` = verse 2) is the genuinely missing piece. | Medium — needs a key-buffer state machine on top of FreeShow's group system. |
| Auto-advance the schedule after Go Live | FreeShow's `Next item on last slide` setting is related but not the same, and having two overlapping auto-advance rules is a good way to confuse an operator. | Small. |
| `Ctrl+N` Alerts / `Ctrl+M` live message / `Ctrl+F` foldback tab | FreeShow has no alert-ticker feature at all. This is a feature to build, not a shortcut to remap. Workaround today: an Overlay containing a scrolling text item. | Large. |
| `Ctrl+Enter` split slide | FreeShow has the same operation as `Alt+Enter` ("cut in half"). Pure alias. | Trivial. |
| `Ctrl+Del` delete schedule item | FreeShow uses `Delete` on the selected project item. | Trivial. |

### Already in FreeShow — nothing needed

- **Importing your EasyWorship songs** — `Settings → Files → Import`, or see
  `src/frontend/converters/easyworship.ts`. Your existing library comes across.
- Schedule ≈ **Project list**, already double-click-to-go-live.
- Themes ≈ **Templates + Styles**. Resource area ≈ the **Drawer** tabs.
- RSS **Feeds**, **PowerPoint** presentations, **Scripture**.
- Foldback ≈ **Stage Display** and multi-output.
- `Ctrl+S`, `Ctrl+Z`, `Ctrl+Y`, `Home`, `End`.

Sources for the EasyWorship behaviour used above:
[EasyWorship 7 shortcut keys](https://support.easyworship.com/support/solutions/articles/24000020383-shortcut-keys-for-easyworship-7),
[Quick Start Guide](https://support.easyworship.com/support/solutions/articles/24000020385-quick-start-guide),
[Keyboard shortcuts guide](https://support.easyworship.com/support/solutions/articles/24000053191-easyworship-keyboard-shortcuts-guide).

---

## How it is built (and why it will survive upstream updates)

FreeShow moves fast. Over the fetched history, the files this feature naturally wants to edit
have churned hard:

| File | commits |
|---|---|
| `public/lang/en.json` | 247 |
| `src/frontend/stores.ts` | 194 |
| `src/frontend/components/slide/Slide.svelte` | 156 |
| `src/frontend/components/show/Slides.svelte` | 124 |

Editing those the obvious way would mean conflicts on nearly every sync. So the fork follows
five rules:

1. **All logic lives in `src/frontend/easyworship/`** — a directory upstream will never create,
   so it can never conflict.
2. **Upstream files get single-line edits only** — a guard or a mount, never a refactor. All 33
   of them are tagged `EASYFREESHOW SEAM` and catalogued in
   [`docs/UPSTREAM-SEAMS.md`](docs/UPSTREAM-SEAMS.md).
3. **Reuse existing extension points rather than adding plumbing:**
   - Settings ride in the existing `special` store — typed `any`, already persisted. Zero edits
     to `stores.ts`.
   - UI strings are merged into the `dictionary` store at runtime. **`en.json` is never touched.**
   - Double-click is detected from `MouseEvent.detail` (the click count), which FreeShow already
     relies on elsewhere — so no new event bindings on `<Slide>`.
   - The preview highlight is a `data-ew-preview` attribute plus injected CSS — no new prop on
     `Slide.svelte`.
   - Black/Logo state rides on `outputs[id].ewMode`, and the `outputs` store is already broadcast
     to every output window, so it reaches the projector with no new IPC. It is kept *out* of
     `out.*` because `isOutCleared()` enumerates every key there.
4. **`main` mirrors upstream and is never committed to.** Work lives on `easyworship` and is
   **rebased**, not merged, so the patch series stays readable.
5. **Upstream what you can.** An opt-in double-click setting is a popular request and is the only
   way to reach a permanently zero-conflict state. Not attempted yet.

Result: **9 files, 33 added lines**, everything else in new files.

### Syncing with a new FreeShow release

```powershell
git fetch upstream --tags
git switch main; git merge --ff-only upstream/main; git push
git switch easyworship
git rebase upstream/main          # or a tag: git rebase v1.6.6
git grep -n "EASYFREESHOW SEAM"   # 9 files should still report seams
npm install
npm run test:svelte
npm start
```

Any conflict will be in one of the seam lines. Re-apply it from `docs/UPSTREAM-SEAMS.md`.

---

## Building the Windows 11 installer

### Prerequisites

| Requirement | Notes |
|---|---|
| **Node.js 22.12+** | `package.json` enforces this. Node 24 LTS works. |
| **Python 3.12** with `setuptools` | node-gyp needs it. Newer Pythons have caused problems — 3.12 is what upstream documents. |
| **Visual Studio Build Tools 2022** with the **"Desktop development with C++"** workload *and* a Windows SDK | Required by the native modules (`better-sqlite3`, `@discordjs/opus`, `grandiose`, `macadam`). Having the Build Tools installed is **not** enough — the C++ workload must be selected. |

Install the C++ workload from an elevated prompt:

```powershell
winget install --id Microsoft.VisualStudio.2022.BuildTools --override "--quiet --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
```

Verify it took:

```powershell
& "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
```

That must print a path. If it prints nothing, the workload is not installed and `npm install`
will fail on `grandiose` with *"Could not find any Visual Studio installation to use"*.

### Build

```powershell
cd C:\Users\John\Repos\EasyFreeshow
npm install                                   # runs electron-builder install-app-deps
npm start                                     # dev run - check the feature first
npm run build                                 # vite + servers + electron tsc
npx electron-builder --config config/building/electron-builder-local.yaml --win nsis
```

The installer lands in **`dist/`** as `EasyFreeShow-<version>-x64.exe`.

### Why a separate builder config

Upstream's `config/building/electron-builder.yaml` carries `azureSignOptions` — ChurchApps'
Azure Trusted Signing certificate, which a local build cannot use. `electron-builder-local.yaml`
is a copy without it, and also renames the app:

- `productName: EasyFreeShow`, `appId: app.easyfreeshow` — so it installs **alongside** stock
  FreeShow with its own settings folder rather than overwriting it.
- NSIS is set to a normal (non-one-click) installer so you can choose the install directory.

Builds from it are **unsigned**, so Windows SmartScreen will warn on first run — "More info" →
"Run anyway". Keeping it as a separate file means upstream edits to the original never conflict.

---

## Verifying a change

```powershell
npm run test:svelte    # svelte-check
npm run lint
npm run test:unit
npm run test:format
```

Manual checks with two monitors, `npm start`:

1. **Mode off** — every click behaves as stock FreeShow. This is the regression gate.
2. **Mode on, song not live** — first click outlines the slide, output unchanged; double click
   goes live.
3. **Mode on, song live** — single clicks change verses immediately.
4. **Focus Mode** — clicking into a *different* song needs a double click.
5. **Ctrl+B / Ctrl+L** — output blacks out / shows the logo, preview mirrors it, toggles back.
6. **Ctrl+C** — clears slide text; with slides selected it still copies.
7. **Arrows** — `↑`/`↓` change slide, `←`/`→` change project item; editing items still works.
8. **Ctrl+Space** — control window and live output swap monitors.
9. **Preview stepper** — stepping never changes the output; Go Live does.
10. **Restart** — settings persist.
11. **Packaged build** — install from `dist/` and repeat 2, 3, 5.
