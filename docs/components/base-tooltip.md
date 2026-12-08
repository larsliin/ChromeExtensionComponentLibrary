<script setup>
import BaseButton from '../../src/components/BaseButton.vue'
import BaseTooltip from '../../src/components/BaseTooltip.vue'

const placements = [
  'top-start', 'top', 'top-end',
  'bottom-start', 'bottom', 'bottom-end',
  'left-start', 'left', 'left-end',
  'right-start', 'right', 'right-end',
]
</script>

# BaseTooltip

Hover and keyboard-focus tooltip for buttons and similar controls. It has an arrow tip that follows the placement, is always dark in both themes, has no border, and stays inside the window by flipping and shifting. Wrap the trigger element and pass the tooltip text.

<ComponentPreview>
  <BaseTooltip text="Refresh the configuration">
    <BaseButton variant="tool" aria-label="Refresh config">
      <i class="bi bi-arrow-clockwise" aria-hidden="true" />
    </BaseButton>
  </BaseTooltip>
  <BaseTooltip text="Copy the link to the clipboard" placement="bottom">
    <BaseButton variant="secondary">Copy link</BaseButton>
  </BaseTooltip>
  <BaseTooltip text="Disabled tooltips are never shown" disabled>
    <BaseButton variant="secondary">Disabled tooltip</BaseButton>
  </BaseTooltip>
</ComponentPreview>

```vue
<script setup lang="ts">
import { BaseButton, BaseTooltip } from 'chrome-extension-component-library'
</script>

<template>
  <BaseTooltip text="Copy the link to the clipboard" placement="bottom">
    <BaseButton variant="secondary">Copy link</BaseButton>
  </BaseTooltip>
</template>
```

## Placement

`placement` is the preferred side and alignment, as in Popper: `top`, `bottom`, `left` or `right`, optionally followed by `-start` or `-end`. The arrow always points at the center of the trigger.

<ComponentPreview>
  <BaseTooltip v-for="placement in placements" :key="placement" :text="`Placement: ${placement}`" :placement="placement">
    <BaseButton variant="secondary">{{ placement }}</BaseButton>
  </BaseTooltip>
</ComponentPreview>

If the tooltip does not fit on the preferred side, it flips to the opposite side when there is more room there. It is then shifted along the edge to stay at least 8px inside the window, and the arrow still points at the trigger.

Set `offset` to add spacing between the arrow tip and the trigger:

<ComponentPreview>
  <BaseTooltip text="Offset: 0">
    <BaseButton variant="secondary">offset 0</BaseButton>
  </BaseTooltip>
  <BaseTooltip text="Offset: 12" :offset="12">
    <BaseButton variant="secondary">offset 12</BaseButton>
  </BaseTooltip>
</ComponentPreview>

```vue
<BaseTooltip text="Offset: 12" :offset="12">
  <BaseButton variant="secondary">offset 12</BaseButton>
</BaseTooltip>
```

## Rich content

The tooltip is at most 240px wide, so long text wraps. Use the `content` slot for formatted text.

<ComponentPreview>
  <BaseTooltip text="Tooltips are limited in width, so a long description wraps onto several lines instead of stretching across the window.">
    <BaseButton variant="secondary">Long text</BaseButton>
  </BaseTooltip>
  <BaseTooltip placement="bottom">
    <template #content>Save <strong>Ctrl+S</strong></template>
    <BaseButton variant="secondary">Slot content</BaseButton>
  </BaseTooltip>
</ComponentPreview>

```vue
<BaseTooltip placement="bottom">
  <template #content>Save <strong>Ctrl+S</strong></template>
  <BaseButton variant="secondary">Save</BaseButton>
</BaseTooltip>
```

## Heading and hint

Set `hint` to show `text` as a bold heading with a smaller secondary line below it. The `content` slot takes precedence over both.

<ComponentPreview>
  <BaseTooltip text="Rectangle crop" hint="Drag to select a rectangular area">
    <BaseButton variant="secondary">Heading and hint</BaseButton>
  </BaseTooltip>
</ComponentPreview>

```vue
<BaseTooltip text="Rectangle crop" hint="Drag to select a rectangular area">
  <BaseButton variant="secondary">Crop</BaseButton>
</BaseTooltip>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `text` | `string` | — | Tooltip text, or the heading when `hint` is set. Nothing is shown without `text` or a `content` slot |
| `hint` | `string` | — | Secondary line under `text`. Ignored when the `content` slot is provided |
| `placement` | `TooltipPlacement` | `'top'` | `top`, `top-start`, `top-end`, `bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, `left-end`, `right`, `right-start`, `right-end` |
| `offset` | `number` | `0` | Extra pixels between the arrow tip and the trigger. Negative values are treated as `0` |
| `delay` | `number` | `400` | Milliseconds before the tooltip appears. It hides immediately |
| `disabled` | `boolean` | `false` | Never shows the tooltip |

`TooltipPlacement` is an exported type.

## Slots

| Slot | Description |
|------|-------------|
| default | The trigger. Only the first element is used for positioning, events, and `aria-describedby` |
| `content` | Tooltip content that replaces `text` |

## Behavior and accessibility

- The tooltip appears on mouse hover and on keyboard focus (`:focus-visible`) after `delay`. It does not appear for touch input.
- Escape, a pointer press, moving the pointer away, or moving focus away hides it.
- It has `role="tooltip"` and does not take pointer events, so it never blocks the page.
- It is rendered in `<body>` with fixed positioning, so parents with `overflow: hidden` do not clip it. It follows its trigger on scroll and resize.
- The wrapper element uses `display: contents`, so it does not affect the layout of the trigger. Classes and attributes belong on the trigger, not on `BaseTooltip`.
- Tooltips supplement the trigger. Do not put essential information or interactive content in them; give icon-only triggers an accessible name.
- Do not wrap a component that sets a native `title`, or the browser shows its own tooltip as well. [BaseIconButton](/components/base-icon-button), [BaseMenuSelect](/components/base-menu-select) and [BaseToggleGroup](/components/base-toggle-group) already include a `BaseTooltip` and render no native `title`.

## Tokens used

The tooltip is the same in dark and light themes.

- `--color-tooltip-bg`, `--color-tooltip-text`
- `--font-family-base`, `--radius-panel`, `--shadow-floating-panel`
