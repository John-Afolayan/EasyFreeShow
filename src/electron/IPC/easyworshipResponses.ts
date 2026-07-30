import type { Rectangle } from "electron"
import { getMainWindow } from ".."
import { Main } from "../../types/IPC/Main"

/**
 * EasyFreeShow's electron-side IPC additions.
 *
 * Kept in its own file and spread into mainResponses with a single line, so upstream edits to
 * responsesMain.ts (a large, frequently-touched map) never conflict with ours.
 */
export const easyworshipResponses = {
    /**
     * Move the control window onto a given display. Used by Ctrl+Space, which swaps the
     * control window and the live output between monitors the way EasyWorship does.
     */
    [Main.EW_MOVE_MAIN_WINDOW]: (bounds: Rectangle) => {
        const window = getMainWindow()
        if (!window || !bounds?.width || !bounds?.height) return

        // leaving fullscreen/maximised first, otherwise setBounds is ignored on Windows
        if (window.isFullScreen()) window.setFullScreen(false)
        if (window.isMaximized()) window.unmaximize()

        window.setBounds({ x: Math.round(bounds.x), y: Math.round(bounds.y), width: Math.round(bounds.width), height: Math.round(bounds.height) })
        window.maximize()
    }
}
