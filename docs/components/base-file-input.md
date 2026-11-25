<script setup>
import { ref } from 'vue'
import BaseFileInput from '../../src/components/BaseFileInput.vue'

const file = ref(null)
const image = ref(null)
const disabledFile = ref(null)
</script>

# BaseFileInput

A compact single-file field. Click anywhere on the field to open the native file browser, then see the selected filename. Matches the library's other fields in both light and dark themes.

This component selects a file; it does not upload it to a server.

## Basic usage

<ComponentPreview>
  <div style="width: 100%; max-width: 320px">
    <label for="example-file">Attachment</label>
    <BaseFileInput id="example-file" v-model="file" name="attachment" />
    <p>Selected: <code>{{ file?.name ?? 'None' }}</code></p>
  </div>
</ComponentPreview>

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BaseFileInput } from 'chrome-extension-component-library'

const file = ref<File | null>(null)
</script>

<template>
  <label for="attachment">Attachment</label>
  <BaseFileInput id="attachment" v-model="file" name="attachment" />
</template>
```

The clear button appears after choosing a file. It clears both the model and the native selection, returns focus to the field, and does not reopen the file browser. You can then select the same file again. Cancelling the browser preserves the previous selection.

## Accepted file types

<ComponentPreview>
  <div style="width: 100%; max-width: 320px">
    <label for="example-image">Image</label>
    <BaseFileInput
      id="example-image"
      v-model="image"
      accept="image/*"
      placeholder="Choose an image"
      clear-label="Clear selected image"
    />
  </div>
</ComponentPreview>

```vue
<BaseFileInput
  v-model="file"
  accept=".json,application/json"
  aria-label="Configuration file"
  placeholder="Choose a JSON file"
/>
```

`accept` is a native file-picker hint, not validation. Validate file type, size, and content in the consuming application and on the server if uploading.

## Disabled

<ComponentPreview>
  <div style="width: 100%; max-width: 320px">
    <BaseFileInput v-model="disabledFile" aria-label="Disabled attachment" disabled />
  </div>
</ComponentPreview>

Disabled fields cannot open the picker or clear a selection.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `v-model` | `File \| null` | `null` | The selected file, or `null` when empty. Initialize your parent model to `null` |
| `placeholder` | `string` | `'Choose a file'` | Visible text when no file is selected |
| `clearLabel` | `string` | `'Clear selected file'` | Accessible name and tooltip for the clear button |
| `disabled` | `boolean` | `false` | Disables the native input and clear button |

Only one file is supported; `multiple` is always disabled. No chips, drag-and-drop UI, previews, progress indicators, or upload service are included.

Native attributes and listeners are forwarded to the actual `<input type="file">`, including `id`, `name`, `accept`, `capture`, `required`, `form`, `aria-label`, `aria-labelledby`, `aria-describedby`, `@change`, and `@cancel`. Classes and styles also target the native input; size the containing element to size the whole field.

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `update:modelValue` | `File \| null` | The selected file after a native change, or `null` after clearing |

Clearing updates the model but does not dispatch a synthetic native `change` event. Use `v-model` to observe both choosing and clearing.

## Model and forms

Setting the model to `null` resets the native input. Assigning a `File` programmatically also synchronizes its native file list using the browser's `DataTransfer` API, so native `FormData` and `required` validation reflect the model. A filename string is not a valid model value.

Reset the model to `null` when resetting a form. No file is read, persisted, or uploaded automatically.

## Accessibility

Provide a visible `<label for="...">`, `aria-label`, or `aria-labelledby`; placeholder text is not an accessible name. The component retains a real, focusable file input rather than simulating one with a text field.

Tab focuses the picker, and native keyboard activation opens the file browser. The clear button is a separate keyboard-operable control. Visible focus outlines use the shared focus token. Long filenames are truncated visually, with the full filename available in the input's default tooltip and native accessible file value.

## Exposed methods

| Method | Description |
|--------|-------------|
| `focus()` | Focuses the native file input without opening the picker |

## Tokens used

`--color-text`, `--color-text-muted`, `--color-editor-bg`, `--color-border`, `--color-focus`, `--color-hover`, `--radius-button`, `--font-family-base`, `--line-height-base`.
