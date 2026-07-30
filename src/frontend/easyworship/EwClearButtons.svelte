<script lang="ts">
    import Icon from "../components/helpers/Icon.svelte"
    import T from "../components/helpers/T.svelte"
    import MaterialButton from "../components/inputs/MaterialButton.svelte"
    import { labelsDisabled, outLocked, outputs, special } from "../stores"
    import { getEwMode, toggleBlack, toggleLogo } from "./outputMode"
    import { ewFeature } from "./settings"

    // $outputs / $special are updaters
    $: show = ewFeature("ewBlackLogoButtons", $special)
    $: mode = $outputs ? getEwMode() : ""
</script>

{#if show}
    <span class="group ewOutputButtons">
        <MaterialButton style="padding: 0.3em 0.6em;" class={mode === "black" ? "ewActive" : ""} disabled={$outLocked} title="easyworship.black_title" on:click={toggleBlack}>
            <Icon id="close" size={1.2} white />
            {#if !$labelsDisabled}<T id="easyworship.black" />{/if}
        </MaterialButton>

        <MaterialButton style="padding: 0.3em 0.6em;" class={mode === "logo" ? "ewActive" : ""} disabled={$outLocked} title="easyworship.logo_title" on:click={toggleLogo}>
            <Icon id="image" size={1.2} white />
            {#if !$labelsDisabled}<T id="easyworship.logo" />{/if}
        </MaterialButton>
    </span>
{/if}

<style>
    .group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
    }
    .group :global(button) {
        flex-grow: 1;
        border-radius: 0;
    }
</style>
