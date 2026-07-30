<script lang="ts">
    import { special } from "../stores"
    import Title from "../components/input/Title.svelte"
    import MaterialFilePicker from "../components/inputs/MaterialFilePicker.svelte"
    import MaterialToggleSwitch from "../components/inputs/MaterialToggleSwitch.svelte"
    import { imageExtensions } from "../values/extensions"
    import { setEwValue, ewValue, type EwSettingKey } from "./settings"

    // $special is the updater - every value is read through ewValue() so defaults stay in one place
    $: enabled = ewValue("easyWorshipMode", $special) === true

    function change(key: EwSettingKey, e: CustomEvent<boolean> | CustomEvent<string>) {
        setEwValue(key, e.detail)
    }
</script>

<Title label="easyworship.title" icon="options" />

<MaterialToggleSwitch label="easyworship.enable" title="easyworship.enable_hint" checked={enabled} defaultValue={false} on:change={(e) => change("easyWorshipMode", e)} />

<div class="group" class:disabled={!enabled}>
    <MaterialToggleSwitch label="easyworship.double_click" title="easyworship.double_click_hint" checked={ewValue("ewDoubleClickToProject", $special) === true} defaultValue={true} disabled={!enabled} on:change={(e) => change("ewDoubleClickToProject", e)} />

    <MaterialToggleSwitch label="easyworship.black_logo_buttons" checked={ewValue("ewBlackLogoButtons", $special) === true} defaultValue={true} disabled={!enabled} on:change={(e) => change("ewBlackLogoButtons", e)} />

    <MaterialFilePicker label="easyworship.logo_file" title="easyworship.logo_file_hint" value={ewValue("ewLogoPath", $special) || ""} filter={{ name: "Image", extensions: imageExtensions }} disabled={!enabled} showThumbnail allowEmpty on:change={(e) => change("ewLogoPath", e)} />

    <MaterialToggleSwitch label="easyworship.ew_keys" title="easyworship.ew_keys_hint" checked={ewValue("ewKeys", $special) === true} defaultValue={true} disabled={!enabled} on:change={(e) => change("ewKeys", e)} />

    <MaterialToggleSwitch label="easyworship.arrow_keys" title="easyworship.arrow_keys_hint" checked={ewValue("ewArrowKeys", $special) === true} defaultValue={true} disabled={!enabled} on:change={(e) => change("ewArrowKeys", e)} />

    <MaterialToggleSwitch label="easyworship.swap_screens" title="easyworship.swap_screens_hint" checked={ewValue("ewSwapScreens", $special) === true} defaultValue={true} disabled={!enabled} on:change={(e) => change("ewSwapScreens", e)} />

    <MaterialToggleSwitch label="easyworship.preview_stepper" title="easyworship.preview_stepper_hint" checked={ewValue("ewPreviewStepper", $special) === true} defaultValue={true} disabled={!enabled} on:change={(e) => change("ewPreviewStepper", e)} />
</div>

<style>
    .group {
        transition: 0.2s opacity;
    }
    .group.disabled {
        opacity: 0.45;
    }
</style>
