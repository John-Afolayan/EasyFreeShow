import { writable, get } from "svelte/store"

export type PreviewRef = {
    showId: string
    layout: string
    index: number
    projectIndex: number
}

/**
 * The "preview cursor" - the slide the operator has clicked but NOT sent to the output.
 *
 * This is the piece EasyWorship has and FreeShow does not: a selection that is separate from
 * what is live. It backs both the single-click highlight in the slide grid and the preview
 * stepper in the right-hand panel.
 *
 * Deliberately NOT stored in FreeShow's `selected` store. `selected` drives the context menu
 * and the Delete shortcut (shortcuts.ts `keys.Delete` -> deleteAction), so making every click
 * populate it would mean a stray Delete during a service removes a slide.
 */
export const previewSlide = writable<PreviewRef | null>(null)

const ATTR = "data-ew-preview"

/** The .grid element the cursor currently lives in, so the stepper can move the highlight. */
let currentGrid: Element | null = null
let currentElem: Element | null = null

export function setPreviewSlide(ref: PreviewRef, elem?: Element | null) {
    previewSlide.set(ref)

    if (elem) {
        currentGrid = elem.closest(".grid")
        highlight(elem.closest(".main") || elem)
    } else {
        highlight(currentGrid?.children[ref.index] || null)
    }
}

export function clearPreviewSlide() {
    previewSlide.set(null)
    highlight(null)
    currentGrid = null
}

/** Move the cursor by an offset without touching the output. Returns the new index, or null. */
export function stepPreviewSlide(offset: number, maxIndex: number) {
    const current = get(previewSlide)
    if (!current) return null

    const index = Math.max(0, Math.min(maxIndex, current.index + offset))
    if (index === current.index) return current.index

    setPreviewSlide({ ...current, index })
    return index
}

/** Is this slide the current preview cursor? */
export function isPreviewSlide(ref: Omit<PreviewRef, "projectIndex">, current: PreviewRef | null) {
    if (!current) return false
    return current.showId === ref.showId && current.layout === ref.layout && current.index === ref.index
}

function highlight(elem: Element | null) {
    if (currentElem === elem) return

    currentElem?.removeAttribute(ATTR)
    currentElem = elem
    currentElem?.setAttribute(ATTR, "")
}
