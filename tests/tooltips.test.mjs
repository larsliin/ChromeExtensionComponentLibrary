import assert from 'node:assert/strict';
import test from 'node:test';
import { h, nextTick, shallowRef } from 'vue';
import { BaseTooltip } from '../dist/index.js';
import { createTestRenderer } from './helpers/renderer.mjs';

function mountTooltip(t, { rich = false, theme } = {}) {
    const { renderer, node, listeners, targets, findAll } = createTestRenderer();
    const body = node('body');
    const root = node('root');
    if (theme) root.setAttribute('data-theme', theme);
    targets.set('body', body);
    const windowListeners = new Map();
    const observers = [];
    const globals = {
        document: { ...root.ownerDocument, documentElement: { clientWidth: 800, clientHeight: 600 } },
        window: {
            addEventListener: (name, listener) => windowListeners.set(name, listener),
            removeEventListener: (name) => windowListeners.delete(name),
        },
        ResizeObserver: class {
            constructor(callback) {
                this.callback = callback;
                observers.push(this);
            }
            observe(element) { this.element = element; }
            disconnect() { this.disconnected = true; }
        },
    };
    const previous = Object.fromEntries(Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    Object.assign(globalThis, globals);
    t.mock.timers.enable({ apis: ['setTimeout'] });

    const text = shallowRef(rich ? undefined : 'Tooltip text');
    const content = shallowRef(rich);
    const expanded = shallowRef(false);
    const app = renderer.createApp({
        render: () => h(BaseTooltip, { text: text.value, delay: 400 }, {
            default: () => h('button', { 'aria-describedby': 'existing-description' }, 'Trigger'),
            ...(content.value ? { content: () => h('div', expanded.value ? 'Expanded rich content' : 'Short') } : {}),
        }),
    });
    app.mount(root);
    t.after(() => {
        app.unmount();
        for (const [key, descriptor] of Object.entries(previous)) {
            if (descriptor) Object.defineProperty(globalThis, key, descriptor);
            else delete globalThis[key];
        }
    });
    const wrapper = findAll('span', root)[0];
    const trigger = findAll('button', root)[0];
    trigger.rect = { top: 300, left: 300, bottom: 330, right: 400, width: 100, height: 30 };
    return {
        text, content, expanded, trigger, listeners, windowListeners, observers, root,
        panel: () => findAll('div', body).find((element) => element.props.role === 'tooltip'),
        enter: () => wrapper.props.onPointerenter({ pointerType: 'mouse' }),
        leave: () => wrapper.props.onPointerleave(),
        async advance() {
            t.mock.timers.tick(400);
            await nextTick();
            await nextTick();
        },
    };
}

for (const theme of ['dark', 'light']) {
    test(`teleported tooltip inherits the ${theme} subtree theme and clears it on reopening`, async (t) => {
        const tooltip = mountTooltip(t, { theme });
        tooltip.enter();
        await tooltip.advance();
        assert.equal(tooltip.panel().props['data-theme'], theme);

        tooltip.leave();
        await nextTick();
        tooltip.root.removeAttribute('data-theme');
        tooltip.enter();
        await tooltip.advance();
        assert.equal(tooltip.panel().props['data-theme'], undefined);
    });
}

for (const event of ['Escape', 'pointerdown']) {
    test(`${event} cancels a pending tooltip until the next hover`, async (t) => {
        const tooltip = mountTooltip(t);
        tooltip.enter();
        if (event === 'Escape') tooltip.listeners.get('keydown')?.({ key: 'Escape' });
        else tooltip.listeners.get('pointerdown')?.({});
        await tooltip.advance();
        assert.equal(Boolean(tooltip.panel()), false);
        assert.equal(tooltip.listeners.size, 0);

        tooltip.leave();
        tooltip.enter();
        await tooltip.advance();
        assert.ok(tooltip.panel());
        tooltip.listeners.get('keydown')({ key: 'Escape' });
        await nextTick();
        assert.equal(Boolean(tooltip.panel()), false);
        assert.equal(tooltip.trigger.props['aria-describedby'], 'existing-description');
    });
}

test('rich slot resizing repositions the tooltip and releases observation when hidden', async (t) => {
    const tooltip = mountTooltip(t, { rich: true });
    tooltip.enter();
    await tooltip.advance();
    const panel = tooltip.panel();
    panel.rect = { width: 120, height: 30 };
    tooltip.windowListeners.get('resize')();
    await nextTick();
    assert.equal(panel.props.style.top, '260px');

    tooltip.expanded.value = true;
    await nextTick();
    panel.rect = { width: 220, height: 100 };
    assert.ok(tooltip.observers.some((observer) => observer.element === panel));
    for (const observer of tooltip.observers) observer.callback([]);
    await nextTick();
    assert.equal(panel.props.style.top, '190px');
    assert.equal(panel.props.style.left, '240px');

    tooltip.leave();
    await nextTick();
    assert.equal(Boolean(tooltip.panel()), false);
    assert.ok(tooltip.observers.length > 0);
    assert.ok(tooltip.observers.every((observer) => observer.disconnected));
    assert.equal(tooltip.windowListeners.size, 0);
});

for (const rich of [false, true]) {
    test(`removing ${rich ? 'the content slot' : 'text'} hides the tooltip and restores descriptions`, async (t) => {
        const tooltip = mountTooltip(t, { rich });
        tooltip.enter();
        await tooltip.advance();
        assert.ok(tooltip.panel());
        assert.notEqual(tooltip.trigger.props['aria-describedby'], 'existing-description');

        tooltip.text.value = '';
        tooltip.content.value = false;
        await nextTick();
        await nextTick();
        assert.equal(Boolean(tooltip.panel()), false);
        assert.equal(tooltip.trigger.props['aria-describedby'], 'existing-description');
        assert.equal(tooltip.listeners.size, 0);
    });
}
