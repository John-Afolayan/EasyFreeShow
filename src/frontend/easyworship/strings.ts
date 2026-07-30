import { get } from "svelte/store"
import { dictionary } from "../stores"

/**
 * EasyFreeShow's UI strings.
 *
 * These are merged into the `dictionary` store at runtime instead of being added to
 * public/lang/en.json. en.json is one of the highest-churn files upstream (247 commits in the
 * fetched history), so editing it would guarantee a merge conflict on nearly every sync.
 * translateText() resolves "easyworship.foo" from the store exactly the same way either way.
 *
 * English only - FreeShow's translations come from Transifex, which we don't feed into.
 * Any locale falls back to these strings, which is the same behaviour as an untranslated key.
 */
const strings: { [key: string]: string } = {
    // settings tab
    title: "EasyWorship mode",
    enable: "Enable EasyWorship mode",
    enable_hint: "Turns on the EasyWorship-style behaviours below. With this off, the app behaves exactly like standard FreeShow.",

    section_clicking: "Clicking",
    double_click: "Double-click to go live",
    double_click_hint: "A song that is not on the output needs a double-click to go live. Once it is live, single clicks change slides as usual.",

    section_output: "Output",
    black_logo_buttons: "Show Black and Logo buttons",
    logo_file: "Logo image",
    logo_file_hint: "Optional. If empty, the Logo button reveals the output style's background image, which is how FreeShow normally does logos.",

    section_keyboard: "Keyboard",
    ew_keys: "EasyWorship show control keys",
    ew_keys_hint: "Ctrl+B black, Ctrl+L logo, Ctrl+C clear text.",
    arrow_keys: "EasyWorship arrow keys",
    arrow_keys_hint: "Up/Down change slide, Left/Right change project item.",
    swap_screens: "Ctrl+Space swaps screens",
    swap_screens_hint: "Swaps the control window and the live output between monitors.",

    section_preview: "Preview",
    preview_stepper: "Independent preview stepper",
    preview_stepper_hint: "Step through slides in the preview without changing the live output.",

    section_not_implemented: "Not implemented",
    not_implemented_hint: "These EasyWorship behaviours are documented in EASYWORSHIP.md but not built yet.",
    page_down_go_live: "Page Down sends selection live",
    group_targeting: "V / C / number + Enter slide targeting",
    auto_advance_schedule: "Auto-advance schedule after going live",

    // output controls
    black: "Black",
    logo: "Logo",
    black_title: "Black out the output [Ctrl+B]",
    logo_title: "Show the logo [Ctrl+L]",

    // preview stepper
    preview_previous: "Preview previous slide",
    preview_next: "Preview next slide",
    go_live: "Go live",
    go_live_title: "Send the previewed slide to the output",
    preview_of: "Preview $1 / $2"
}

let applied = false

/** Merge the easyworship namespace into the dictionary, and keep it there across language changes. */
export function registerStrings() {
    if (applied) return
    applied = true

    merge(get(dictionary))
    dictionary.subscribe(merge)
}

function merge(dict: any) {
    if (!dict || dict.easyworship) return

    // setting the store from inside its own subscriber is safe here because the guard above
    // makes the second pass a no-op
    dictionary.update((a) => {
        a.easyworship = { ...strings }
        return a
    })
}
