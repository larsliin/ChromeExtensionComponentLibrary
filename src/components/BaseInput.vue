<script setup lang="ts">
    import { computed, nextTick, shallowRef, useAttrs, useId, useTemplateRef, watch } from 'vue';

    defineOptions({ inheritAttrs: false });

    const props = withDefaults(defineProps<{
        autocomplete?: boolean;
        items?: readonly string[];
        disabled?: boolean;
        readonly?: boolean;
    }>(), {
        autocomplete: false,
        items: () => [],
        disabled: false,
        readonly: false,
    });

    const model = defineModel<string>();
    const attrs = useAttrs();
    const root = useTemplateRef<HTMLDivElement>('root');
    const input = useTemplateRef<HTMLInputElement>('input');
    const panel = useTemplateRef<HTMLUListElement>('panel');
    const id = useId();
    const inputId = `${id}-input`;
    const panelId = `${id}-suggestions`;
    const open = shallowRef(false);
    const activeIndex = shallowRef(-1);
    const composing = shallowRef(false);
    const interactive = computed(() => props.autocomplete && !props.disabled && !props.readonly);
    const filteredItems = computed(() => {
        const query = (model.value ?? '').toLowerCase();
        return props.items.filter((item) => item.toLowerCase().includes(query));
    });
    const expanded = computed(() => interactive.value && open.value && filteredItems.value.length > 0);
    const activeId = computed(() => expanded.value && activeIndex.value >= 0
        && activeIndex.value < filteredItems.value.length ? `${id}-option-${activeIndex.value}` : undefined);

    defineExpose({ focus: () => input.value?.focus() });

    function suggestionsLabel() {
        if (typeof attrs['aria-label'] === 'string') return attrs['aria-label'];
        return Array.from(input.value?.labels ?? [])
            .map((label) => label.textContent?.trim()).filter(Boolean).join(' ') || 'Suggestions';
    }

    function close() {
        open.value = false;
        activeIndex.value = -1;
    }

    function showSuggestions() {
        if (interactive.value) open.value = true;
    }

    function updateValue(event: Event) {
        if (props.disabled || props.readonly || composing.value) return;
        model.value = (event.target as HTMLInputElement).value;
        activeIndex.value = -1;
        showSuggestions();
    }

    function finishComposition(event: CompositionEvent) {
        composing.value = false;
        updateValue(event);
    }

    function selectItem(index: number) {
        const item = filteredItems.value[index];
        if (!interactive.value || !expanded.value || item === undefined) return;
        model.value = item;
        close();
        input.value?.focus();
    }

    function handleKeydown(event: KeyboardEvent) {
        if (!interactive.value || composing.value || event.isComposing || event.keyCode === 229) return;
        if (event.key === 'Escape' && expanded.value) {
            event.preventDefault();
            event.stopPropagation();
            close();
        } else if (event.key === 'Tab') {
            close();
        } else if (event.key === 'Enter' && activeId.value) {
            event.preventDefault();
            selectItem(activeIndex.value);
        } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && filteredItems.value.length > 0) {
            event.preventDefault();
            const count = filteredItems.value.length;
            const direction = event.key === 'ArrowDown' ? 1 : -1;
            activeIndex.value = !expanded.value || activeIndex.value < 0
                ? (direction === 1 ? 0 : count - 1)
                : (activeIndex.value + direction + count) % count;
            open.value = true;
        }
    }

    watch([model, () => props.items.slice()], () => { activeIndex.value = -1; });
    watch(interactive, (enabled) => { if (!enabled) close(); });
    watch(expanded, (isExpanded, _previous, onCleanup) => {
        const element = root.value;
        const ownerDocument = element?.ownerDocument;
        if (!isExpanded || !element || !ownerDocument) return;
        function closeOnOutsidePointer(event: PointerEvent) {
            if (!event.composedPath().includes(element!)) close();
        }
        ownerDocument.addEventListener('pointerdown', closeOnOutsidePointer);
        onCleanup(() => ownerDocument.removeEventListener('pointerdown', closeOnOutsidePointer));
    });
    watch(activeId, async (optionId) => {
        if (!optionId) return;
        await nextTick();
        if (activeId.value === optionId) {
            panel.value?.children[activeIndex.value]?.scrollIntoView({ block: 'nearest' });
        }
    });
</script>

<template>
    <div ref="root" class="input-wrapper">
        <input
            :id="inputId"
            ref="input"
            type="text"
            v-bind="$attrs"
            class="base-input"
            :value="model"
            :disabled="disabled"
            :readonly="readonly"
            :autocomplete="autocomplete ? 'off' : undefined"
            :role="autocomplete ? 'combobox' : undefined"
            :aria-autocomplete="autocomplete ? 'list' : undefined"
            :aria-expanded="autocomplete ? expanded : undefined"
            :aria-controls="expanded ? panelId : undefined"
            :aria-activedescendant="activeId"
            @input="updateValue"
            @focus="showSuggestions"
            @click="showSuggestions"
            @blur="close"
            @keydown="handleKeydown"
            @compositionstart="composing = true; close()"
            @compositionend="finishComposition"
        />
        <ul
            v-if="expanded"
            :id="panelId"
            ref="panel"
            class="input-suggestions"
            role="listbox"
            :aria-label="suggestionsLabel()"
            :aria-labelledby="typeof $attrs['aria-labelledby'] === 'string' ? $attrs['aria-labelledby'] : undefined"
        >
            <li
                v-for="(item, index) in filteredItems"
                :id="`${id}-option-${index}`"
                :key="index"
                class="input-suggestion"
                :class="{ 'input-suggestion--active': activeIndex === index }"
                role="option"
                :aria-selected="activeIndex === index"
                @pointerdown.prevent
                @click="selectItem(index)"
            >
                {{ item }}
            </li>
        </ul>
    </div>
</template>

<style scoped>
    .input-wrapper {
        position: relative;
        width: 100%;
        min-width: 0;
    }

    .base-input {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        min-height: 32px;
        padding: 5px 10px;
        font-family: var(--font-family-base);
        font-size: 12px;
        color: var(--color-text);
        background: var(--color-editor-bg);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-button);
    }

    .base-input::placeholder {
        color: var(--color-text-muted);
        opacity: 1;
    }

    .base-input:hover:not(:disabled) {
        border-color: var(--color-text-muted);
    }

    .base-input:focus-visible {
        outline: 2px solid var(--color-focus);
        outline-offset: 2px;
    }

    .base-input:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    .input-suggestions {
        position: absolute;
        z-index: 10;
        box-sizing: border-box;
        top: calc(100% + 6px);
        left: 0;
        width: 100%;
        max-height: 200px;
        overflow-y: auto;
        margin: 0;
        padding: 4px;
        list-style: none;
        font-family: var(--font-family-base);
        font-size: 12px;
        color: var(--color-text);
        background: var(--color-panel-raised);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-panel);
        box-shadow: var(--shadow-floating-panel);
    }

    .input-suggestion {
        padding: 6px;
        border-radius: var(--radius-button);
        overflow-wrap: anywhere;
        cursor: pointer;
    }

    .input-suggestion:hover {
        background: var(--color-hover);
    }

    .input-suggestion--active {
        background: var(--color-active);
    }
</style>
