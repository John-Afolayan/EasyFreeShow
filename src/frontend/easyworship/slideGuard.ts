import { get } from "svelte/store"
import { getActiveOutputs } from "../components/helpers/output"
import { outputs, outputSlideCache } from "../stores"
import { clearPreviewSlide, setPreviewSlide, type PreviewRef } from "./previewCursor"
import { ewFeature } from "./settings"

/**
 * The core EasyWorship behaviour: you cannot put a different song on the screen with one click.
 *
 * Rule, matching EasyWorship's Preview pane / Live pane split:
 *
 * If the song in the grid is already on the output, a single click changes slides exactly as
 * stock FreeShow does - changing verse during a song has to stay fast. For any other song the
 * first click only moves the preview cursor, and a double click sends it live.
 *
 * Called as the first line of slideClick() in src/frontend/components/show/Slides.svelte.
 * Returns true to let FreeShow's own handler run unchanged.
 */
export function allowSlideProject(e: MouseEvent | any, ref: PreviewRef): boolean {
    if (!ewFeature("ewDoubleClickToProject")) return true

    // modifier clicks are multi-select / alt-project in FreeShow - never our business.
    // slideClick() returns on its own for ctrl/meta/shift.
    if (e?.ctrlKey || e?.metaKey || e?.shiftKey) return true

    if (isShowLive(ref)) return true

    // MouseEvent.detail is the click count, so a double click arrives as a second click event
    // with detail === 2. This is how FreeShow already detects double clicks elsewhere
    // (MaterialButton.svelte, Projects.svelte), and it means we need no new event binding.
    if ((e?.detail ?? 1) >= 2) {
        clearPreviewSlide()
        return true
    }

    setPreviewSlide(ref, e?.currentTarget || e?.target)
    return false
}

/**
 * Is this show+layout what the output is currently showing?
 *
 * Mirrors how Slides.svelte decides which slides to outline as active, including
 * outputSlideCache - a show that was cleared with Esc/F2 still counts as "the current song",
 * so getting it back after a clear does not need a double click.
 */
function isShowLive(ref: PreviewRef) {
    const allOutputs = get(outputs)
    const cache = get(outputSlideCache)

    return getActiveOutputs(allOutputs, false, true).some((outputId) => {
        const output = allOutputs[outputId]
        if (!output || output.stageOutput) return false

        const outSlide = output.out?.slide || cache[outputId]
        if (!outSlide) return false
        if (outSlide.id !== ref.showId || outSlide.layout !== ref.layout) return false

        // in Focus Mode the same show can appear twice in a project - only the outputted
        // instance counts as live (same check Slides.svelte makes for its active outline)
        if (ref.projectIndex !== -1 && outSlide.projectIndex !== undefined && outSlide.projectIndex !== ref.projectIndex) return false

        return true
    })
}
