<script setup lang="ts">
    import { useTemplateRef, watch } from 'vue';
    import BaseIconButton from './BaseIconButton.vue';

    defineOptions({ inheritAttrs: false });

    const props = withDefaults(defineProps<{
        placeholder?: string;
        clearLabel?: string;
        disabled?: boolean;
    }>(), {
        placeholder: 'Choose a file',
        clearLabel: 'Clear selected file',
        disabled: false,
    });

    const model = defineModel<File | null>({ default: null });
    const input = useTemplateRef<HTMLInputElement>('input');

    defineExpose({ focus: () => input.value?.focus() });

    function updateFile(event: Event) {
        if (props.disabled) return;
        model.value = (event.target as HTMLInputElement).files?.[0] ?? null;
    }

    function clear() {
        if (props.disabled) return;
        if (input.value) input.value.value = '';
        model.value = null;
        input.value?.focus();
    }

    watch([model, input], ([file, element]) => {
        if (!element) return;
        if (!file) {
            element.value = '';
        } else if (element.files?.length !== 1 || element.files[0] !== file) {
            // Keep native form submission and validity in sync with parent model changes.
            const transfer = new DataTransfer();
            transfer.items.add(file);
            element.files = transfer.files;
        }
    }, { flush: 'post' });
</script>

<template>
    <div class="file-input" :class="{ 'file-input--disabled': disabled }">
        <input
            ref="input"
            :title="model?.name"
            v-bind="$attrs"
            class="file-input__native"
            type="file"
            :multiple="false"
            :disabled="disabled"
            @change="updateFile"
        />
        <span class="file-input__display" aria-hidden="true">
            <i class="bi bi-paperclip file-input__icon" />
            <span class="file-input__name" :class="{ 'file-input__name--empty': !model }">
                {{ model?.name ?? placeholder }}
            </span>
        </span>
        <BaseIconButton
            v-if="model"
            class="file-input__clear"
            :label="clearLabel"
            :disabled="disabled"
            @click="clear"
        >
            <i class="bi bi-x-lg" aria-hidden="true" />
        </BaseIconButton>
    </div>
</template>

<style scoped>
    .file-input {
        position: relative;
        width: 100%;
        min-width: 0;
    }

    .file-input__native {
        position: absolute;
        z-index: 1;
        box-sizing: border-box;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
    }

    .file-input__display {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        gap: 6px;
        width: 100%;
        min-width: 0;
        min-height: 32px;
        padding: 5px 36px 5px 10px;
        font-family: var(--font-family-base);
        font-size: 12px;
        line-height: var(--line-height-base);
        color: var(--color-text);
        background: var(--color-editor-bg);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-button);
    }

    .file-input__icon {
        flex: 0 0 auto;
        color: var(--color-text-muted);
    }

    .file-input__name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .file-input__name--empty {
        color: var(--color-text-muted);
    }

    .file-input:hover:not(.file-input--disabled) .file-input__display {
        border-color: var(--color-text-muted);
    }

    .file-input__native:focus-visible + .file-input__display {
        outline: 2px solid var(--color-focus);
        outline-offset: 2px;
    }

    .file-input--disabled .file-input__display {
        opacity: 0.6;
    }

    .file-input__native:disabled {
        cursor: not-allowed;
    }

    .file-input :deep(.file-input__clear) {
        position: absolute;
        z-index: 2;
        top: 50%;
        right: 4px;
        width: 24px;
        height: 24px;
        font-size: 12px;
        transform: translateY(-50%);
    }
</style>
