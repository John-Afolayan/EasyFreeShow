# Upstream seams

Every line EasyFreeShow adds to a file that upstream FreeShow owns. All of them are tagged with
the comment `EASYFREESHOW SEAM`, so you can always find them again:

```powershell
git grep -n "EASYFREESHOW SEAM"
```

Everything else the fork does lives in files upstream will never create:
`src/frontend/easyworship/`, `src/electron/IPC/easyworshipResponses.ts`,
`config/building/electron-builder-local.yaml`, `EASYWORSHIP.md`, and this file.

That is the whole point. When `git rebase upstream/main` conflicts, it will be in one of the
lines below and nowhere else, so re-applying is a copy-paste rather than an investigation.

## The seams

Current total: **9 files, 33 added lines, 2 changed lines.**

### `src/frontend/utils/startup.ts` — boot the module

```ts
import { initEasyWorship } from "../easyworship" // EASYFREESHOW SEAM
```
```ts
async function startupMain() {
    initEasyWorship() // EASYFREESHOW SEAM
```

### `src/frontend/components/show/Slides.svelte` — the double-click guard

```ts
import { allowSlideProject } from "../../easyworship" // EASYFREESHOW SEAM
```
First line of `slideClick`:
```ts
if (!allowSlideProject(e, { showId, layout: activeLayout, index, projectIndex })) return // EASYFREESHOW SEAM
```

### `src/frontend/utils/shortcuts.ts` — global key layer

```ts
import { handleEwKeydown } from "../easyworship/keys" // EASYFREESHOW SEAM
```
In `keydown`, immediately after the `guideActive` check:
```ts
if (handleEwKeydown(e)) return // EASYFREESHOW SEAM
```

### `src/frontend/components/output/preview/Preview.svelte` — key layer + stepper

```ts
import EwPreviewStepper from "../../../easyworship/EwPreviewStepper.svelte" // EASYFREESHOW SEAM
import { handleEwKeydown } from "../../../easyworship/keys" // EASYFREESHOW SEAM
```
In `keydown`, after the `guideActive` / `activePopup` check:
```ts
if (handleEwKeydown(e)) return // EASYFREESHOW SEAM
```
In the markup, first child of `{#if $activePage === "show"}`:
```svelte
<EwPreviewStepper />
<!-- EASYFREESHOW SEAM -->
```

`handleEwKeydown` is called from both `shortcuts.ts` and here on purpose — FreeShow splits its
keyboard handling across the two and we need to get in front of both. It de-duplicates
internally with a `WeakSet`, so the order the browser fires them in does not matter.

### `src/frontend/components/output/Output.svelte` — black / logo layer

```ts
import EwOutputLayer from "../../easyworship/EwOutputLayer.svelte" // EASYFREESHOW SEAM
```
Last child inside `<Zoomed>`, after `<Draw />`:
```svelte
<EwOutputLayer {outputId} />
<!-- EASYFREESHOW SEAM -->
```

### `src/frontend/components/output/preview/ClearButtons.svelte` — black / logo buttons

```ts
import EwClearButtons from "../../../easyworship/EwClearButtons.svelte" // EASYFREESHOW SEAM
```
Above the existing `<span class="group">`:
```svelte
<EwClearButtons />
<!-- EASYFREESHOW SEAM -->
```

### `src/frontend/components/settings/tabs/General.svelte` — settings UI

```ts
import EwSettings from "../../../easyworship/EwSettings.svelte" // EASYFREESHOW SEAM
```
At the end of the file:
```svelte
<EwSettings />
<!-- EASYFREESHOW SEAM -->
```

### `src/types/IPC/Main.ts` — one IPC channel for Ctrl+Space

End of the `Main` enum (note `FFMPEG_DOWNLOAD` gains a trailing comma):
```ts
    FFMPEG_DOWNLOAD = "FFMPEG_DOWNLOAD",
    // EASYFREESHOW SEAM
    EW_MOVE_MAIN_WINDOW = "EW_MOVE_MAIN_WINDOW"
```
End of `MainSendPayloads`:
```ts
    // EASYFREESHOW SEAM
    [Main.EW_MOVE_MAIN_WINDOW]: { x: number; y: number; width: number; height: number }
```

`MainResponses` is `{ [ID in Main]: MainHandler<ID> }`, so a new enum member **must** have a
handler or the electron build fails to typecheck. That is why this is two files, not one.

### `src/electron/IPC/responsesMain.ts` — register that channel

```ts
import { easyworshipResponses } from "./easyworshipResponses" // EASYFREESHOW SEAM
```
End of the `mainResponses` object (the preceding entry gains a trailing comma):
```ts
    ...easyworshipResponses // EASYFREESHOW SEAM
```

## Things deliberately NOT touched

| File | Why it was avoided |
|---|---|
| `public/lang/en.json` | 247 commits upstream. Strings are merged into the `dictionary` store at runtime by `easyworship/strings.ts` instead. |
| `src/frontend/stores.ts` | 194 commits. Settings ride in the existing `special` store, which is typed `any` and already persisted. |
| `src/frontend/components/slide/Slide.svelte` | 156 commits. The preview highlight is a `data-ew-preview` attribute set from JS plus injected CSS — no new prop, no template change. |
| `config/building/electron-builder.yaml` | Local Windows builds use a separate `electron-builder-local.yaml`. |
| `src/frontend/components/settings/SettingsTabs.svelte`, `types/Tabs.ts` | Adding a settings *tab* would have meant a new tab id type, a new icon, and profile-access wiring across 4 files. A section at the bottom of the existing General tab costs 2 lines. |

## Rebase procedure

```powershell
git fetch upstream --tags
git switch main; git merge --ff-only upstream/main; git push
git switch easyworship
git rebase upstream/main       # or a tag: git rebase v1.6.6
git grep -n "EASYFREESHOW SEAM"   # confirm all 9 files still carry their seams
npm install; npm run test:svelte
```

If a seam is lost to a conflict, re-add it from this file. If upstream has *restructured* the
function a seam lives in (e.g. `slideClick` is renamed or moved), the fix is to find the new
equivalent location — the guard only needs to run before FreeShow decides to change the output.
