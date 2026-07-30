import { registerStrings } from "./strings"
import { registerStyles } from "./styles"

/**
 * EasyFreeShow - EasyWorship-style behaviours for FreeShow.
 *
 * This directory holds every line of the fork's own logic. Upstream FreeShow files are only
 * ever touched with a single guard or mount line, so `git rebase upstream/main` stays cheap.
 * See docs/UPSTREAM-SEAMS.md for the full list of those lines and EASYWORSHIP.md for the
 * feature documentation.
 *
 * Everything here is inert until the user turns on "EasyWorship mode" in Settings > General.
 */

let initialized = false

/** Called once from startupMain() in src/frontend/utils/startup.ts. */
export function initEasyWorship() {
    if (initialized) return
    initialized = true

    registerStrings()
    registerStyles()
}

// re-exported so upstream seam lines only ever import from "easyworship" / "easyworship/index"
export { allowSlideProject } from "./slideGuard"
export { handleEwKeydown } from "./keys"
export { isEwEnabled, ewFeature } from "./settings"
