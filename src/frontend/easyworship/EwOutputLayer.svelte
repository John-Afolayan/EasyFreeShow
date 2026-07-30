<script lang="ts">
    import { encodeFilePath } from "../components/helpers/media"
    import { outputs } from "../stores"
    import { getLogoPath, type EwMode } from "./outputMode"

    export let outputId = ""

    // read straight from the outputs store - it is already synced to every output window,
    // so the projector and the preview both react without any extra IPC
    $: mode = (($outputs[outputId] as any)?.ewMode || "") as EwMode
    $: logoPath = mode === "logo" ? getLogoPath(outputId) : ""
</script>

{#if mode === "black"}
    <div class="ewLayer black" />
{:else if mode === "logo"}
    <div class="ewLayer logo">
        {#if logoPath}
            <img src={encodeFilePath(logoPath)} alt="logo" draggable="false" />
        {/if}
    </div>
{/if}

<style>
    .ewLayer {
        position: absolute;
        inset: 0;
        z-index: 100;
        pointer-events: none;
    }

    .black {
        background-color: #000;
    }

    .logo {
        background-color: #000;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .logo img {
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
</style>
