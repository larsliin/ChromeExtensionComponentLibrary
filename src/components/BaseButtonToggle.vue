<script setup lang="ts" generic="T extends string">
    import { useId } from 'vue';
    import type { SelectOption } from '../types';

    const props = withDefaults(defineProps<{
        label: string;
        options: readonly SelectOption<T>[];
        disabled?: boolean;
        name?: string;
    }>(), {
        disabled: false,
    });

    const model = defineModel<T>({ required: true });
    const groupName = useId();

    function selectOption(option: SelectOption<T>, event: Event) {
        if (props.disabled || option.disabled || !(event.target as HTMLInputElement).checked) return;
        model.value = option.value;
    }
</script>

<template>
    <div class="button-toggle" role="radiogroup" :aria-label="label" :aria-disabled="disabled || undefined">
        <label
            v-for="option in options"
            :key="option.value"
            class="button-toggle__option"
            :title="option.title || option.label"
        >
            <input
                class="button-toggle__radio"
                type="radio"
                :name="name ?? groupName"
                :value="option.value"
                :checked="model === option.value"
                :disabled="disabled || option.disabled"
                required
                @change="selectOption(option, $event)"
            />
            <span class="button-toggle__text">{{ option.label }}</span>
        </label>
    </div>
</template>

<style scoped>
    .button-toggle {
        display: inline-flex;
        align-items: stretch;
        box-sizing: border-box;
        max-width: 100%;
        min-width: 0;
        padding: 3px;
        gap: 2px;
        background: var(--color-panel-raised);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-panel);
    }

    .button-toggle__option {
        position: relative;
        display: flex;
        min-width: 0;
    }

    .button-toggle__radio {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
    }

    .button-toggle__text {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 24px;
        padding: 3px 10px;
        box-sizing: border-box;
        font-family: var(--font-family-base);
        font-size: 12px;
        line-height: var(--line-height-base);
        text-align: center;
        overflow-wrap: anywhere;
        color: var(--color-text-muted);
        border-radius: var(--radius-button);
    }

    .button-toggle__radio:hover:not(:disabled) + .button-toggle__text {
        color: var(--color-text);
        background: var(--color-hover);
    }

    .button-toggle__radio:checked + .button-toggle__text {
        color: var(--color-text);
        background: var(--color-active);
    }

    .button-toggle__radio:focus-visible + .button-toggle__text {
        outline: 1px solid var(--color-focus);
        outline-offset: -2px;
    }

    .button-toggle__radio:disabled {
        cursor: not-allowed;
    }

    .button-toggle__radio:disabled + .button-toggle__text {
        opacity: 0.6;
    }
</style>
