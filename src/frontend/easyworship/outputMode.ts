import { get } from "svelte/store"
import { getActiveOutputs } from "../components/helpers/output"
import { outLocked, outputs, styles } from "../stores"
import { ewValue } from "./settings"

export type EwMode = "" | "black" | "logo"

/**
 * EasyWorship's Black (Ctrl+B) and Logo (Ctrl+L) output toggles.
 *
 * State lives on `outputs[id].ewMode` rather than `outputs[id].out.ewMode`, for two reasons.
 * First, the `outputs` store is already broadcast to every output window (listeners.ts), so
 * this syncs to the projector for free - no new IPC channel, no receivers.ts edit.
 * Second, isOutCleared() in components/helpers/output.ts enumerates every key of `out` to
 * decide whether the output is empty, so an unknown key there would break the Clear All
 * button and the restore-output flow.
 */

export function getEwMode(outputId?: string): EwMode {
    const allOutputs = get(outputs)
    const id = outputId || getTargetOutputs()[0]
    return (allOutputs[id]?.ewMode as EwMode) || ""
}

export function setEwMode(mode: EwMode) {
    if (get(outLocked)) return

    const ids = getTargetOutputs()
    outputs.update((a) => {
        ids.forEach((id) => {
            if (!a[id]) return
            if (mode) (a[id] as any).ewMode = mode
            else delete (a[id] as any).ewMode
        })
        return a
    })
}

/** Ctrl+B - black the output, or restore it if it is already black. */
export function toggleBlack() {
    setEwMode(getEwMode() === "black" ? "" : "black")
}

/** Ctrl+L - cover the output with the logo, or take it away again. */
export function toggleLogo() {
    setEwMode(getEwMode() === "logo" ? "" : "logo")
}

/**
 * The image the logo layer draws.
 *
 * Prefers the image picked in Settings, then falls back to the output style's background
 * image - which is how FreeShow already does logos (ClearButtons.svelte reveals it whenever
 * the background layer is cleared), so most users already have one configured.
 *
 * Returns "" if neither is set, in which case the layer is plain black.
 */
export function getLogoPath(outputId: string) {
    const explicit = ewValue("ewLogoPath")
    if (explicit) return explicit as string

    const styleId = get(outputs)[outputId]?.style || ""
    return get(styles)[styleId]?.backgroundImage || ""
}

/** Normal (non-stage, non-key) outputs - the same set FreeShow's clear actions target. */
function getTargetOutputs() {
    return getActiveOutputs(get(outputs), true, true, true)
}
