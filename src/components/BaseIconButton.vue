<script setup lang="ts">
    import { useTemplateRef } from 'vue';
    import type { TooltipPlacement } from '../types';
    import BaseButton from './BaseButton.vue';
    import BaseTooltip from './BaseTooltip.vue';

    // The tooltip wrapper is the root element, so attributes belong on the button instead.
    defineOptions({ inheritAttrs: false });

    withDefaults(defineProps<{
        /** Accessible name and default tooltip heading. Required because the button has no visible text. */
        label: string;
        /** Tooltip heading, falling back to the accessible label. Never rendered as a native `title`. */
        title?: string;
        /** Secondary tooltip line under the heading. */
        hint?: string;
        placement?: TooltipPlacement;
        /** Toggle state. Leave undefined for plain action buttons so `aria-pressed` is omitted. */
        active?: boolean;
        variant?: 'tool' | 'primary' | 'secondary';
    }>(), {
        placement: 'top',
        active: undefined,
        variant: 'tool',
    });

    defineSlots<{
        default?: () => unknown;
        /** Replaces the tooltip content, e.g. to show a keyboard shortcut. */
        tooltip?: () => unknown;
    }>();

    const button = useTemplateRef<InstanceType<typeof BaseButton>>('button');

    defineExpose({
        focus: () => button.value?.focus(),
        getBoundingClientRect: () => button.value?.getBoundingClientRect(),
    });
</script>

<template>
    <BaseTooltip :text="title || label" :hint="hint" :placement="placement">
        <template v-if="$slots.tooltip" #content>
            <slot name="tooltip" />
        </template>
        <BaseButton
            ref="button"
            :variant="variant"
            :class="{ 'is-active': active, 'action-icon-button': variant !== 'tool' }"
            :aria-label="label"
            :aria-pressed="active"
            v-bind="$attrs"
        >
            <slot />
        </BaseButton>
    </BaseTooltip>
</template>

<style scoped>
.action-icon-button {
    display: grid;
    flex: 0 0 auto;
    place-items: center;
    box-sizing: border-box;
    width: 34px;
    height: 34px;
    padding: 0;
    font-size: 16px;
}

.action-icon-button :deep(svg) {
    width: 16px;
    height: 16px;
}

.action-icon-button.primary-button.is-active:not(:disabled) {
    background: var(--color-accent-active);
    border-color: var(--color-accent-active);
}

.action-icon-button.secondary-button {
    color: var(--color-text);
    background: var(--color-button-secondary);
    border-color: var(--color-button-secondary-border);
}

.action-icon-button.secondary-button:hover:not(:disabled) {
    background: var(--color-button-secondary-hover);
    border-color: var(--color-button-secondary-border-hover);
}

.action-icon-button.secondary-button:active:not(:disabled),
.action-icon-button.secondary-button.is-active:not(:disabled) {
    background: var(--color-active);
    border-color: var(--color-accent);
}
</style>
