<script setup lang="ts">
    import { nextTick, onBeforeUnmount, shallowRef, useId, useTemplateRef, watch } from 'vue';
    import type { TooltipPlacement } from '../types';

    type Side = 'top' | 'bottom' | 'left' | 'right';

    const OPPOSITE_SIDE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
    // Minimum distance from the trigger, which leaves room for the arrow tip.
    const ARROW_GAP = 10;
    const VIEWPORT_MARGIN = 8;
    // Keeps the arrow clear of the tooltip's rounded corners.
    const ARROW_INSET = 14;

    const props = withDefaults(defineProps<{
        /** Tooltip text. Use the `content` slot for anything richer. */
        text?: string;
        /** Secondary line shown under `text`. Ignored when the `content` slot is provided. */
        hint?: string;
        /** Preferred position. The tooltip flips or shifts when it would overflow the window. */
        placement?: TooltipPlacement;
        /** Extra pixels between the tooltip's arrow tip and the trigger. */
        offset?: number;
        /** Milliseconds before the tooltip appears. */
        delay?: number;
        disabled?: boolean;
    }>(), {
        placement: 'top',
        offset: 0,
        delay: 400,
        disabled: false,
    });

    const slots = defineSlots<{
        /** The element the tooltip belongs to, e.g. a button. Only the first element is used. */
        default?: () => unknown;
        content?: () => unknown;
    }>();

    const root = useTemplateRef<HTMLSpanElement>('root');
    const tooltip = useTemplateRef<HTMLDivElement>('tooltip');
    const id = useId();
    const visible = shallowRef(false);
    const side = shallowRef<Side>('top');
    const tooltipStyle = shallowRef<Record<string, string>>({});

    let hovered = false;
    let focused = false;
    let dismissed = false;
    let listening = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function getTrigger(): Element | null {
        return root.value?.firstElementChild ?? null;
    }

    function clamp(value: number, min: number, max: number): number {
        return Math.min(Math.max(value, min), Math.max(min, max));
    }

    function position() {
        const trigger = getTrigger()?.getBoundingClientRect();
        const tooltipRect = tooltip.value?.getBoundingClientRect();
        if (!trigger || !tooltipRect) return;

        const { width, height } = tooltipRect;
        const viewportWidth = document.documentElement.clientWidth;
        const viewportHeight = document.documentElement.clientHeight;
        const [preferred, align = 'center'] = props.placement.split('-') as [Side, 'start' | 'end' | undefined];
        const gap = ARROW_GAP + Math.max(props.offset, 0);

        const space: Record<Side, number> = {
            top: trigger.top - VIEWPORT_MARGIN,
            bottom: viewportHeight - trigger.bottom - VIEWPORT_MARGIN,
            left: trigger.left - VIEWPORT_MARGIN,
            right: viewportWidth - trigger.right - VIEWPORT_MARGIN,
        };
        const horizontal = preferred === 'left' || preferred === 'right';
        const required = (horizontal ? width : height) + gap;
        const opposite = OPPOSITE_SIDE[preferred];
        const finalSide = space[preferred] < required && space[opposite] > space[preferred] ? opposite : preferred;

        let left: number;
        let top: number;
        if (!horizontal) {
            top = finalSide === 'top' ? trigger.top - gap - height : trigger.bottom + gap;
            left = align === 'start' ? trigger.left : align === 'end' ? trigger.right - width : trigger.left + trigger.width / 2 - width / 2;
        } else {
            left = finalSide === 'left' ? trigger.left - gap - width : trigger.right + gap;
            top = align === 'start' ? trigger.top : align === 'end' ? trigger.bottom - height : trigger.top + trigger.height / 2 - height / 2;
        }
        left = clamp(left, VIEWPORT_MARGIN, viewportWidth - width - VIEWPORT_MARGIN);
        top = clamp(top, VIEWPORT_MARGIN, viewportHeight - height - VIEWPORT_MARGIN);

        // The arrow always points at the center of the trigger, even after the tooltip was shifted.
        const arrowOffset = horizontal
            ? clamp(trigger.top + trigger.height / 2 - top, ARROW_INSET, height - ARROW_INSET)
            : clamp(trigger.left + trigger.width / 2 - left, ARROW_INSET, width - ARROW_INSET);

        side.value = finalSide;
        tooltipStyle.value = {
            top: `${top}px`,
            left: `${left}px`,
            visibility: 'visible',
            '--tooltip-arrow-offset': `${arrowOffset}px`,
        };
    }

    function show() {
        if (!props.disabled && (props.text || slots.content)) visible.value = true;
    }

    function hide() {
        clearTimeout(timer);
        visible.value = false;
    }

    function dismiss() {
        dismissed = true;
        hide();
    }

    function sync() {
        clearTimeout(timer);
        if (!(hovered || focused) || dismissed || props.disabled) {
            hide();
            return;
        }
        if (!visible.value) timer = setTimeout(show, props.delay);
    }

    function handlePointerEnter(event: PointerEvent) {
        if (event.pointerType === 'touch') return;
        hovered = true;
        dismissed = false;
        sync();
    }

    function handlePointerLeave() {
        hovered = false;
        sync();
    }

    function handleFocusIn(event: FocusEvent) {
        // Only keyboard focus shows the tooltip; mouse presses are covered by hover.
        if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
        focused = true;
        dismissed = false;
        sync();
    }

    function handleFocusOut() {
        focused = false;
        sync();
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.key === 'Escape') dismiss();
    }

    function setDescribedBy(add: boolean) {
        const trigger = getTrigger();
        if (!trigger) return;
        const ids = (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((token) => token && token !== id);
        if (add) ids.push(id);
        if (ids.length) trigger.setAttribute('aria-describedby', ids.join(' '));
        else trigger.removeAttribute('aria-describedby');
    }

    function removeListeners() {
        if (!listening) return;
        listening = false;
        document.removeEventListener('keydown', handleKeydown, true);
        document.removeEventListener('pointerdown', dismiss, true);
        window.removeEventListener('resize', position);
        window.removeEventListener('scroll', position, true);
    }

    watch(visible, async (isVisible, _wasVisible, onCleanup) => {
        if (!isVisible) {
            removeListeners();
            setDescribedBy(false);
            return;
        }
        let cancelled = false;
        onCleanup(() => { cancelled = true; });
        tooltipStyle.value = { top: '0px', left: '0px', visibility: 'hidden' };
        await nextTick();
        if (cancelled) return;
        position();
        setDescribedBy(true);
        listening = true;
        document.addEventListener('keydown', handleKeydown, true);
        document.addEventListener('pointerdown', dismiss, true);
        window.addEventListener('resize', position);
        window.addEventListener('scroll', position, true);
    });

    watch(() => props.disabled, (isDisabled) => {
        if (isDisabled) hide();
    });

    // Content can change while the tooltip is open, so keep the placement in sync.
    watch(() => [props.text, props.hint, props.placement, props.offset], () => {
        if (visible.value) void nextTick(position);
    });

    onBeforeUnmount(() => {
        clearTimeout(timer);
        removeListeners();
    });
</script>

<template>
    <span
        ref="root"
        class="tooltip-root"
        @pointerenter="handlePointerEnter"
        @pointerleave="handlePointerLeave"
        @focusin="handleFocusIn"
        @focusout="handleFocusOut"
    >
        <slot />
        <Teleport to="body">
            <div
                v-if="visible"
                :id="id"
                ref="tooltip"
                class="tooltip"
                role="tooltip"
                :data-side="side"
                :style="tooltipStyle"
            >
                <span class="tooltip__arrow" aria-hidden="true" />
                <slot name="content">
                    <template v-if="hint">
                        <div class="tooltip__heading">{{ text }}</div>
                        <div class="tooltip__hint">{{ hint }}</div>
                    </template>
                    <template v-else>{{ text }}</template>
                </slot>
            </div>
        </Teleport>
    </span>
</template>

<style scoped>
    /* Generates no box, so it never affects the layout of the trigger. */
    .tooltip-root {
        display: contents;
    }

    .tooltip {
        position: fixed;
        z-index: 1000;
        box-sizing: border-box;
        width: max-content;
        max-width: min(240px, calc(100vw - 16px));
        padding: 6px 10px;
        font-family: var(--font-family-base);
        font-size: 12px;
        font-weight: 400;
        line-height: 1.4;
        color: var(--color-tooltip-text);
        text-align: left;
        overflow-wrap: anywhere;
        pointer-events: none;
        background-color: var(--color-tooltip-bg);
        border-radius: var(--radius-panel);
        box-shadow: var(--shadow-floating-panel);
    }

    .tooltip__heading {
        font-size: 13px;
        font-weight: 600;
    }

    .tooltip__hint {
        margin-top: 2px;
        font-size: 12px;
        line-height: 1.4;
    }

    /* A rotated square centered on the tooltip edge; the half inside the tooltip blends into its background. */
    .tooltip__arrow {
        position: absolute;
        z-index: -1;
        width: 12px;
        height: 12px;
        background-color: var(--color-tooltip-bg);
        border-radius: 2px;
        transform: translate(-50%, -50%) rotate(45deg);
    }

    .tooltip[data-side='top'] .tooltip__arrow {
        top: 100%;
        left: var(--tooltip-arrow-offset);
    }

    .tooltip[data-side='bottom'] .tooltip__arrow {
        top: 0;
        left: var(--tooltip-arrow-offset);
    }

    .tooltip[data-side='left'] .tooltip__arrow {
        top: var(--tooltip-arrow-offset);
        left: 100%;
    }

    .tooltip[data-side='right'] .tooltip__arrow {
        top: var(--tooltip-arrow-offset);
        left: 0;
    }
</style>
