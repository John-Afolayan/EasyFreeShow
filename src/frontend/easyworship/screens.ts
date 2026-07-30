import { get } from "svelte/store"
import { OUTPUT } from "../../types/Channels"
import { Main } from "../../types/IPC/Main"
import { getActiveOutputs } from "../components/helpers/output"
import { requestMain, sendMain } from "../IPC/main"
import { outputs } from "../stores"
import { send } from "../utils/request"

type Bounds = { x: number; y: number; width: number; height: number }
type Display = { id: number | string; bounds: Bounds }

/**
 * Ctrl+Space - swap the control window and the live output between monitors.
 *
 * EasyWorship has this as a single keystroke, and operators use it constantly when a laptop
 * ends up plugged in "the wrong way round". FreeShow can do it, but only by hand in
 * Settings > Display settings.
 */
export async function swapScreens() {
    const outputId = getActiveOutputs(get(outputs), true, true, true)[0]
    const output = get(outputs)[outputId]
    if (!output) return false

    const displays: Display[] = (await requestMain(Main.GET_DISPLAYS)) || []
    if (displays.length < 2) return false

    const outputDisplay = findDisplay(displays, output.bounds as Bounds)
    const mainDisplay = findDisplay(displays, getWindowBounds())
    if (!outputDisplay || !mainDisplay || outputDisplay.id === mainDisplay.id) return false

    // output takes over the display the control window is on
    outputs.update((a) => {
        if (!a[outputId]) return a
        a[outputId].bounds = { ...mainDisplay.bounds }
        a[outputId].screen = mainDisplay.id.toString()
        return a
    })
    send(OUTPUT, ["UPDATE_BOUNDS"], { id: outputId, bounds: mainDisplay.bounds })

    // ...and the control window moves to where the output was
    sendMain(Main.EW_MOVE_MAIN_WINDOW, outputDisplay.bounds)

    return true
}

/** Where the control window currently sits, in screen coordinates. */
function getWindowBounds(): Bounds {
    return {
        x: window.screenX,
        y: window.screenY,
        width: window.outerWidth,
        height: window.outerHeight
    }
}

/** The display containing the centre of `bounds`, falling back to the closest one. */
function findDisplay(displays: Display[], bounds: Bounds | undefined) {
    if (!bounds) return displays[0]

    const centerX = bounds.x + bounds.width / 2
    const centerY = bounds.y + bounds.height / 2

    const containing = displays.find((d) => centerX >= d.bounds.x && centerX < d.bounds.x + d.bounds.width && centerY >= d.bounds.y && centerY < d.bounds.y + d.bounds.height)
    if (containing) return containing

    let closest = displays[0]
    let closestDistance = Infinity
    displays.forEach((d) => {
        const dx = d.bounds.x + d.bounds.width / 2 - centerX
        const dy = d.bounds.y + d.bounds.height / 2 - centerY
        const distance = dx * dx + dy * dy
        if (distance < closestDistance) {
            closestDistance = distance
            closest = d
        }
    })

    return closest
}
