import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Chrome Extension Component Library',
  description: 'A collection of reusable Vue 3 components for Chrome extensions',
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Theming', link: '/guide/theming' },
      { text: 'Components', link: '/components/' },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Theming', link: '/guide/theming' },
        ],
      },
      {
        text: 'Components',
        items: [
          { text: 'BaseAlert', link: '/components/base-alert' },
          { text: 'BaseButton', link: '/components/base-button' },
          { text: 'BaseButtonToggle', link: '/components/base-button-toggle' },
          { text: 'BaseCheckbox', link: '/components/base-checkbox' },
          { text: 'BaseCodeEditor', link: '/components/base-code-editor' },
          { text: 'BaseCopyButton', link: '/components/base-copy-button' },
          { text: 'BaseDialog', link: '/components/base-dialog' },
          { text: 'BaseFileInput', link: '/components/base-file-input' },
          { text: 'BaseHeroButton', link: '/components/base-hero-button' },
          { text: 'BaseIconButton', link: '/components/base-icon-button' },
          { text: 'BaseInput', link: '/components/base-input' },
          { text: 'BaseListItem', link: '/components/base-list-item' },
          { text: 'BaseLoadingBar', link: '/components/base-loading-bar' },
          { text: 'BaseMenuSelect', link: '/components/base-menu-select' },
          { text: 'BaseNumberInput', link: '/components/base-number-input' },
          { text: 'BaseProductIcon', link: '/components/base-product-icon' },
          { text: 'BaseRangeInput', link: '/components/base-range-input' },
          { text: 'BaseSelect', link: '/components/base-select' },
          { text: 'BaseSpinner', link: '/components/base-spinner' },
          { text: 'BaseSwitch', link: '/components/base-switch' },
          { text: 'BaseToggleGroup', link: '/components/base-toggle-group' },
          { text: 'BaseTooltip', link: '/components/base-tooltip' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/larsliin/ChromeExtensionsComponentLibrary' },
    ],
  },
})
