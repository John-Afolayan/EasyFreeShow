<script lang="ts">
    import Icon from "../components/helpers/Icon.svelte"
    import T from "../components/helpers/T.svelte"
    import { setOutput } from "../components/helpers/output"
    import { updateOut } from "../components/helpers/showActions"
    import { _show } from "../components/helpers/shows"
    import MaterialButton from "../components/inputs/MaterialButton.svelte"
    import Slide from "../components/slide/Slide.svelte"
    import { outLocked, showsCache, special } from "../stores"
    import { clearPreviewSlide, previewSlide, stepPreviewSlide } from "./previewCursor"
    import { ewFeature } from "./settings"

    /**
     * EasyWorship's Preview pane: step through a song's slides without changing what is on
     * the screen, then commit with Go Live.
     *
     * The cursor itself lives in previewCursor.ts and is shared with the slide grid, so
     * clicking a slide and stepping here move the same marker.
     */

    $: show = ewFeature("ewPreviewStepper", $special)

    $: current = $previewSlide
    $: layoutRef = current && $showsCache[current.showId] ? _show(current.showId).layouts([current.layout]).ref()[0] || [] : []
    $: total = layoutRef.length
    $: slideId = current ? layoutRef[current.index]?.id : ""
    $: currentShow = current ? $showsCache[current.showId] : null
    $: slide = slideId ? currentShow?.slides?.[slideId] : null
    $: layoutSlide = current ? layoutRef[current.index]?.data : null

    function step(offset: number) {
        stepPreviewSlide(offset, Math.max(0, total - 1))
    }

    function goLive() {
        if ($outLocked || !current || !layoutRef[current.index]) return

        const { showId, layout, index } = current
        updateOut(showId, index, layoutRef)
        setOutput("slide", { id: showId, layout, index, line: 0 })
    }
</script>

{#if show && current && slide && layoutSlide && currentShow}
    <div class="ewPreview">
        <div class="thumbnail">
            <Slide {slide} {layoutSlide} show={currentShow} showId={current.showId} index={current.index} columns={1} noQuickEdit centerPreview />
        </div>

        <div class="controls">
            <MaterialButton title="easyworship.preview_previous" disabled={current.index <= 0} on:click={() => step(-1)}>
                <Icon id="previous" white />
            </MaterialButton>

            <span class="counter">{current.index + 1} / {total}</span>

            <MaterialButton title="easyworship.preview_next" disabled={current.index >= total - 1} on:click={() => step(1)}>
                <Icon id="next" white />
            </MaterialButton>

            <MaterialButton class="goLive" title="easyworship.go_live_title" disabled={$outLocked} on:click={goLive}>
                <Icon id="play" white right />
                <T id="easyworship.go_live" />
            </MaterialButton>

            <MaterialButton title="clear.general" on:click={clearPreviewSlide}>
                <Icon id="close" white />
            </MaterialButton>
        </div>
    </div>
{/if}

<style>
    .ewPreview {
        display: flex;
        flex-direction: column;
        background-color: var(--primary-darkest);
        border-top: 2px solid var(--primary-lighter);
    }

    .thumbnail {
        display: flex;
        pointer-events: none;
    }

    .controls {
        display: flex;
        align-items: center;
        gap: 2px;
    }
    .controls :global(button) {
        padding: 0.4em 0.6em;
    }
    .controls :global(button.goLive) {
        flex-grow: 1;
        justify-content: center;
    }

    .counter {
        font-size: 0.85em;
        opacity: 0.7;
        padding: 0 6px;
        white-space: nowrap;
    }
</style>
