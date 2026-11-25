<script setup>
import { ref } from 'vue'
import BaseInput from '../../src/components/BaseInput.vue'

const name = ref('')
const browser = ref('')
const browsers = ['Chrome', 'Chromium', 'Firefox', 'Edge', 'Brave', 'Opera', 'Safari', 'Vivaldi']
</script>

# BaseInput

A compact text field with optional autocomplete suggestions. Uses the same colors, sizing, and focus treatment as the library's other form fields, in both light and dark themes.

## Basic input

<ComponentPreview>
  <div style="width: 100%; max-width: 320px">
    <label for="example-name">Name</label>
    <BaseInput id="example-name" v-model="name" placeholder="Enter a name" />
  </div>
</ComponentPreview>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BaseInput } from 'chrome-extension-component-library'

const name = ref('')
</script>

<template>
  <label for="name">Name</label>
  <BaseInput id="name" v-model="name" placeholder="Enter a name" />
</template>
```

## Autocomplete

Set `autocomplete` to `true` and supply string `items`. The list shows on focus and filters by case-insensitive substring as you type. You can select a suggestion or keep any text you enter; this is not a selection-only field.

<ComponentPreview>
  <div style="width: 100%; max-width: 320px">
    <label for="example-browser">Browser</label>
    <BaseInput
      id="example-browser"
      v-model="browser"
      :autocomplete="true"
      :items="browsers"
      placeholder="Choose or type a browser"
    />
    <p>Value: <code>{{ JSON.stringify(browser) }}</code></p>
  </div>
</ComponentPreview>

```vue
<BaseInput
  v-model="browser"
  :autocomplete="true"
  :items="['Chrome', 'Chromium', 'Firefox']"
  aria-label="Browser"
  placeholder="Choose or type a browser"
/>
```

An empty value shows all items in their supplied order. No matches hides the list without changing your text. Choosing a suggestion closes the list and keeps focus in the input. Duplicate strings are supported.

There is no clear button, multiple selection, chips, remote fetching, or custom option rendering. Update `items` from the parent if suggestions change.

## Disabled and readonly

<ComponentPreview>
  <div style="width: 100%; max-width: 320px">
    <BaseInput model-value="Disabled" aria-label="Disabled example" disabled />
  </div>
  <div style="width: 100%; max-width: 320px">
    <BaseInput model-value="Readonly" aria-label="Readonly example" readonly />
  </div>
</ComponentPreview>

Both states prevent autocomplete interaction. A readonly input remains focusable and its text can be selected.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `v-model` | `string` | `undefined` (empty input) | Current text; updates while typing and when choosing a suggestion |
| `autocomplete` | `boolean` | `false` | Enables the library's custom suggestion list |
| `items` | `readonly string[]` | `[]` | Suggestions, filtered by case-insensitive substring |
| `disabled` | `boolean` | `false` | Disables the native input and suggestions |
| `readonly` | `boolean` | `false` | Makes the native input readonly and suppresses suggestions |

Native attributes, styles, classes, and listeners fall through to the `<input>`, not its positioning wrapper. Examples include `id`, `name`, `placeholder`, `required`, `maxlength`, `aria-label`, `aria-describedby`, `@focus`, and `@blur`. The default input type is `text`.

The boolean `autocomplete` prop controls this component's list, not HTML autofill tokens such as `"email"`. When enabled, the input sets native `autocomplete="off"` to avoid competing browser suggestions; browsers may still offer their own autofill.

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:modelValue` | `string` | Updated input text or chosen suggestion |

## Accessibility and keyboard

Provide a visible `<label for="...">`, `aria-label`, or `aria-labelledby`. Placeholder text is not a substitute for a label.

Autocomplete uses an editable combobox with a listbox. Keyboard focus stays in the input, and the active suggestion is exposed through `aria-activedescendant` and scrolled into view. Suggestions are rendered as text, not HTML.

| Key | Behavior |
|-----|----------|
| ArrowDown / ArrowUp | Opens and navigates suggestions, wrapping at either end; does not change the text |
| Enter | Selects the highlighted suggestion; without a highlight, preserves native behavior such as form submission |
| Escape | Dismisses suggestions without clearing the text |
| Tab | Dismisses suggestions and moves focus normally, without selecting |
| Home / End / Left / Right | Preserves native text-editing behavior |

No suggestion is highlighted initially. Typing or changing the value/items resets the highlight. IME composition is supported without selecting suggestions on composition-confirming Enter. Blur closes the list without rejecting free text; focus, click, typing, or arrow navigation can reopen it.

## Exposed methods

| Method | Description |
|--------|-------------|
| `focus()` | Focuses the native input |

## Layout and themes

The field fills its containing element. Constrain that container to set the field and dropdown width. The dropdown has a maximum height of 200px and scrolls vertically.

The dropdown stays inside the component so it inherits local `[data-theme="light"]` / `[data-theme="dark"]` tokens. Ancestors with `overflow: hidden`, `auto`, or `scroll` can clip the panel; allow enough space or use an overflow-visible container. It does not teleport or reposition around viewport edges.

## Tokens used

`--color-text`, `--color-text-muted`, `--color-editor-bg`, `--color-border`, `--color-focus`, `--color-panel-raised`, `--color-hover`, `--color-active`, `--radius-button`, `--radius-panel`, `--shadow-floating-panel`, `--font-family-base`.
