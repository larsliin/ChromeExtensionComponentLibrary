<script setup>
import BaseIconButton from '../../src/components/BaseIconButton.vue'
import { ref } from 'vue'

const panActive = ref(false)
</script>

# BaseIconButton

Square icon-only button with toolbar, primary, and filled secondary variants. Requires a `label`, which is the `aria-label` and the heading of the built-in [BaseTooltip](/components/base-tooltip). The optional `title` replaces the tooltip heading without changing the accessible name, and `hint` adds a secondary line. No native `title` attribute is rendered, so the browser never shows a second tooltip. The default `tool` variant preserves the existing toolbar appearance.

<ComponentPreview>
  <BaseIconButton label="Refresh config">
    <i class="bi bi-arrow-clockwise" aria-hidden="true" />
  </BaseIconButton>
  <BaseIconButton label="Pan" :active="panActive" @click="panActive = !panActive">
    <i class="bi bi-hand-index" aria-hidden="true" />
  </BaseIconButton>
  <BaseIconButton label="Refresh config" disabled>
    <i class="bi bi-arrow-clockwise" aria-hidden="true" />
  </BaseIconButton>
</ComponentPreview>

## Action variants

Use `primary` for a prominent action and `secondary` for a neutral action, such as the buttons in [BaseListItem](/components/base-list-item). Both are 34px squares with 16px icons; the toolbar variant remains 36px with 18px icons.

<ComponentPreview>
  <BaseIconButton variant="primary" label="Open documentation">
    <i class="bi bi-box-arrow-up-right" aria-hidden="true" />
  </BaseIconButton>
  <BaseIconButton variant="secondary" label="Copy link">
    <i class="bi bi-copy" aria-hidden="true" />
  </BaseIconButton>
  <BaseIconButton variant="primary" label="Open documentation" disabled>
    <i class="bi bi-box-arrow-up-right" aria-hidden="true" />
  </BaseIconButton>
  <BaseIconButton variant="secondary" label="Copy link" disabled>
    <i class="bi bi-copy" aria-hidden="true" />
  </BaseIconButton>
</ComponentPreview>

```vue
<BaseIconButton label="Refresh config" @click="refresh">
  <i class="bi bi-arrow-clockwise" aria-hidden="true" />
</BaseIconButton>

<!-- Toggle -->
<BaseIconButton label="Pan" :active="tool === 'pan'" @click="tool = 'pan'">
  <i class="bi bi-hand-index" aria-hidden="true" />
</BaseIconButton>

<BaseIconButton variant="primary" label="Open documentation" @click="openDocs">
  <i class="bi bi-box-arrow-up-right" aria-hidden="true" />
</BaseIconButton>

<BaseIconButton variant="secondary" label="Copy link" @click="copyLink">
  <i class="bi bi-copy" aria-hidden="true" />
</BaseIconButton>
```

## Tooltip

The tooltip heading is `title`, falling back to `label`. Add `hint` for a secondary line and `placement` to choose the preferred side. The tooltip also shows on disabled buttons. For app-specific content such as a keyboard shortcut, use the `tooltip` slot, which replaces the heading and hint.

<ComponentPreview>
  <BaseIconButton label="Pan" hint="Drag the canvas">
    <i class="bi bi-hand-index" aria-hidden="true" />
  </BaseIconButton>
  <BaseIconButton label="Save" placement="bottom">
    <i class="bi bi-floppy" aria-hidden="true" />
    <template #tooltip>Save <strong>Ctrl+S</strong></template>
  </BaseIconButton>
  <BaseIconButton label="Pan" hint="Unavailable without an image" disabled>
    <i class="bi bi-hand-index" aria-hidden="true" />
  </BaseIconButton>
</ComponentPreview>

```vue
<BaseIconButton label="Pan" hint="Drag the canvas" placement="bottom" @click="pan">
  <i class="bi bi-hand-index" aria-hidden="true" />
</BaseIconButton>

<BaseIconButton label="Save" @click="save">
  <i class="bi bi-floppy" aria-hidden="true" />
  <template #tooltip>Save <kbd>Ctrl+S</kbd></template>
</BaseIconButton>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | — | Accessible name and default tooltip heading. Required |
| `title` | `string` | `label` | Tooltip heading. Never rendered as a native `title` attribute |
| `hint` | `string` | — | Secondary tooltip line under the heading |
| `placement` | `TooltipPlacement` | `'top'` | Preferred tooltip position |
| `active` | `boolean` | — | Toggle state. Sets `aria-pressed` and the active style. Omit for plain action buttons |
| `variant` | `'tool' \| 'primary' \| 'secondary'` | `'tool'` | Toolbar, accent-filled, or neutral-filled appearance |

Other attributes (`class`, `disabled`, `type`, `data-*`, ...) and listeners fall through to the `<button>`, not to the tooltip wrapper. Because the wrapper is the component's root element, a parent's scoped styles do not reach the button through the class; use `:deep(.my-class)`.

## Slots

| Slot | Description |
|------|-------------|
| default | Icon content. Mark decorative icons with `aria-hidden="true"` |
| `tooltip` | Tooltip content that replaces the heading and hint |

## Exposed

`focus()` and `getBoundingClientRect()` delegate to the button.

## Tokens used

Uses the corresponding [BaseButton](/components/base-button) tokens, plus the following for the filled secondary variant. This does not change `BaseButton`'s outlined secondary appearance.

- `--color-button-secondary`
- `--color-button-secondary-border`
- `--color-button-secondary-hover`
- `--color-button-secondary-border-hover`
- `--color-active`, `--color-accent`, `--color-text`
