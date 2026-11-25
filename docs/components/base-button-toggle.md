<script setup>
import { ref } from 'vue'
import BaseButtonToggle from '../../src/components/BaseButtonToggle.vue'

const view = ref('list')
const disabledView = ref('list')
const options = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
  { value: 'compact', label: 'Compact', disabled: true },
]
</script>

# BaseButtonToggle

Text-only radio-style segments with one required selection. Clicking the selected segment keeps it selected. Supports light and dark themes.

Use [BaseToggleGroup](./base-toggle-group.md) instead for independent icon-tool toggles, where several tools can be active at once, and fold-out menus.

## Usage

<ComponentPreview>
  <BaseButtonToggle v-model="view" label="View layout" :options="options" />
  <span>Selected: <code>{{ view }}</code></span>
</ComponentPreview>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BaseButtonToggle } from 'chrome-extension-component-library'

const view = ref('list')
const options = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
]
</script>

<template>
  <BaseButtonToggle v-model="view" label="View layout" :options="options" />
</template>
```

Initialize the model to one of the supplied values and keep it valid when changing options. No fallback is silently selected. Use unique option values and at least one enabled option for an interactive group. No multiple selection, deselection, icons, menus, or content slots are included.

## Disabled

<ComponentPreview>
  <BaseButtonToggle v-model="disabledView" label="Disabled layout" :options="options" disabled />
</ComponentPreview>

Disable the entire group with `disabled` or individual options with `option.disabled`. A disabled selected option remains visibly selected.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `v-model` | `T extends string` | Required | Exactly one selected option value |
| `label` | `string` | Required | Accessible name for the radio group |
| `options` | `readonly SelectOption<T>[]` | Required | Text segments with unique values |
| `disabled` | `boolean` | `false` | Disables all segments |
| `name` | `string` | Unique per instance | Native radio group name and form field name |

`SelectOption` is an exported type containing `value`, `label`, optional `title` (tooltip), and optional `disabled`. Labels render as plain text, not HTML. Classes, styles, and other native attributes fall through to the group container.

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:modelValue` | `T` | A newly selected value |

Clicking the already-selected segment does not emit a change.

## Keyboard and forms

Uses native radio inputs inside a named `radiogroup`, styled as text buttons. Tab enters/leaves the group; arrow keys navigate and select enabled options using browser-native radio behavior. Space selects the focused option. Each segment has a visible keyboard focus outline.

The inputs are required and participate in native form validation. Supply `name` to choose their `FormData` key, using different names for independent groups in the same form. No submit buttons are rendered. When resetting a form, reset the parent model as well.

## Tokens used

`--color-panel-raised`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-hover`, `--color-active`, `--color-focus`, `--radius-panel`, `--radius-button`, `--font-family-base`, `--line-height-base`.
