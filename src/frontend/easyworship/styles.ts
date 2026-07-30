import { special } from "../stores"
import { isEwEnabled } from "./settings"

/**
 * Visual tweaks for EasyWorship mode, injected as a global <style> rather than edited into
 * any .svelte file. Everything is scoped under `body.ew-mode`, so it is completely inert
 * while the mode is off.
 *
 * Why this exists: in EasyWorship mode a single click selects a slide instead of projecting
 * it, so "selected" needs to read as a preview cursor. FreeShow's stock selection outline is
 * a 5px solid white ring that looks heavier than the live-output ring, which would be
 * backwards. This restyles it without touching Slide.svelte (156 commits upstream).
 */

const STYLE_ID = "easyworship-styles"

const css = `
/* preview cursor: a dashed ring, deliberately different from the solid live-output ring
   so "I have selected this" never reads as "this is on the screen" */
body.ew-mode [data-ew-preview] {
    outline: 3px dashed var(--text) !important;
    outline-offset: -2px !important;
    z-index: 1;
}
body.ew-mode [data-ew-preview]::after {
    content: "";
    position: absolute;
    inset: 0;
    background-color: rgb(255 255 255 / 0.07);
    pointer-events: none;
}

/* make it obvious which slide is actually live when both rings can be on screen */
body.ew-mode .main.active {
    outline-width: 3px !important;
}

/* the Black / Logo buttons sit with FreeShow's clear buttons but read as toggles */
body.ew-mode .ewOutputButtons {
    display: flex;
}
body.ew-mode .ewOutputButtons button.ewActive {
    background-color: var(--secondary) !important;
    color: var(--secondary-text) !important;
}
`

export function registerStyles() {
    if (typeof document === "undefined") return

    if (!document.getElementById(STYLE_ID)) {
        const elem = document.createElement("style")
        elem.id = STYLE_ID
        elem.textContent = css
        document.head.appendChild(elem)
    }

    // keep body.ew-mode in sync with the setting
    special.subscribe((values) => {
        if (!document.body) return
        document.body.classList.toggle("ew-mode", isEwEnabled(values))
    })
}
