import { get } from "svelte/store"
import { selectProjectShow } from "../components/helpers/showActions"
import { OutputHelper } from "../components/helpers/OutputHelper"
import { clearSlide } from "../components/output/clear"
import { activeEdit, activeStage, outLocked, selected } from "../stores"
import { toggleBlack, toggleLogo } from "./outputMode"
import { swapScreens } from "./screens"
import { ewFeature } from "./settings"

/**
 * EasyWorship's Show Control keys.
 *
 * This runs from two places - the global handler in utils/shortcuts.ts and the show-control
 * handler in Preview.svelte - because FreeShow splits its keyboard handling between them and
 * we need to get in front of both. The WeakSet below makes the second call a no-op, so the
 * action never fires twice regardless of which listener the browser runs first.
 *
 * Returns true when the event has been consumed, i.e. FreeShow should not handle it.
 */
const seen = new WeakSet<KeyboardEvent>()
const consumed = new WeakSet<KeyboardEvent>()

export function handleEwKeydown(e: KeyboardEvent): boolean {
    if (seen.has(e)) return consumed.has(e)
    seen.add(e)

    if (!run(e)) return false

    consumed.add(e)
    e.preventDefault()
    return true
}

function run(e: KeyboardEvent) {
    if (isTyping()) return false

    if (e.ctrlKey || e.metaKey) {
        if (e.altKey || e.shiftKey) return false

        if (e.code === "Space") return ewFeature("ewSwapScreens") ? (swapScreens(), true) : false
        if (!ewFeature("ewKeys")) return false

        // e.key is used rather than e.code so this follows the user's keyboard layout,
        // matching how FreeShow resolves its own Ctrl shortcuts
        const key = e.key.toLowerCase()
        if (key === "b") return (toggleBlack(), true)
        if (key === "l") return (toggleLogo(), true)
        if (key === "c") {
            // Ctrl+C is Copy in FreeShow. Only take it over when there is nothing to copy,
            // so selecting slides and copying them keeps working.
            if (get(selected).id) return false
            if (get(outLocked)) return true

            clearSlide()
            return true
        }

        return false
    }

    if (e.altKey || e.shiftKey) return false
    if (!ewFeature("ewArrowKeys")) return false

    // arrows nudge items around in the editor and on the stage - FreeShow's own arrow
    // shortcuts bail out in that case and so must we
    if (get(activeEdit).items.length || get(activeStage).items.length) return false

    if (e.key === "ArrowUp") return (OutputHelper.advanceOutputs("previous"), true)
    if (e.key === "ArrowDown") return (OutputHelper.advanceOutputs("next"), true)
    if (e.key === "ArrowLeft") return (selectProjectShow("previous"), true)
    if (e.key === "ArrowRight") return (selectProjectShow("next"), true)

    return false
}

/** Is the user in a text box? Never steal keys from an editor. */
function isTyping() {
    const active = document.activeElement as HTMLElement | null
    if (!active) return false

    if (active.tagName === "INPUT" || active.tagName === "TEXTAREA") return true
    if (active.isContentEditable) return true
    return !!active.closest?.(".edit, .editItem")
}
