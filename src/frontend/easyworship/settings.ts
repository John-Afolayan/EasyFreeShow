import { get } from "svelte/store"
import { special } from "../stores"

/**
 * All EasyFreeShow settings live inside FreeShow's existing "special" store.
 *
 * "special" is typed as `any` (stores.ts) and is already persisted with the rest of the
 * settings (save.ts), so this needs zero changes to stores.ts or any type file - which is
 * the point: those files change constantly upstream. See docs/UPSTREAM-SEAMS.md.
 */

export type EwSettingKey =
    | "easyWorshipMode" // master switch - everything else is inert without it
    | "ewDoubleClickToProject"
    | "ewBlackLogoButtons"
    | "ewKeys" // Ctrl+B / Ctrl+L / Ctrl+C
    | "ewArrowKeys" // Up/Down = slides, Left/Right = project items
    | "ewSwapScreens" // Ctrl+Space
    | "ewPreviewStepper"
    | "ewLogoPath"
    // documented-but-not-implemented stubs (see EASYWORSHIP.md)
    | "ewPageDownGoLive"
    | "ewGroupTargeting"
    | "ewAutoAdvanceSchedule"

/** Sub-features default to ON; the master switch defaults to OFF. */
const DEFAULTS: Record<string, boolean> = {
    easyWorshipMode: false,
    ewDoubleClickToProject: true,
    ewBlackLogoButtons: true,
    ewKeys: true,
    ewArrowKeys: true,
    ewSwapScreens: true,
    ewPreviewStepper: true,
    ewPageDownGoLive: false,
    ewGroupTargeting: false,
    ewAutoAdvanceSchedule: false
}

/** Is EasyWorship mode itself turned on? */
export function isEwEnabled(updater: any = null) {
    const values = updater || get(special)
    return values?.easyWorshipMode === true
}

/**
 * Is a specific EasyWorship feature active right now?
 * Always false while the master switch is off, so the fork behaves exactly like
 * upstream FreeShow until the user opts in.
 */
export function ewFeature(key: EwSettingKey, updater: any = null) {
    const values = updater || get(special)
    if (!isEwEnabled(values)) return false

    const value = values?.[key]
    return value === undefined ? DEFAULTS[key] === true : value === true
}

/** Read a raw value (used by the settings UI, which must show state even when the mode is off). */
export function ewValue(key: EwSettingKey, updater: any = null) {
    const values = updater || get(special)
    const value = values?.[key]
    return value === undefined ? DEFAULTS[key] : value
}

export function setEwValue(key: EwSettingKey, value: any) {
    special.update((a) => {
        // match FreeShow's convention: don't persist values that equal the default
        if (value === DEFAULTS[key] || value === "" || value === undefined) delete a[key]
        else a[key] = value

        return a
    })
}
