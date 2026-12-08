import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';
import test from 'node:test';
import { createSSRApp, h, nextTick } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { BaseIconButton, BaseMenuSelect, BaseTooltip } from '../dist/index.js';
import { createTestRenderer } from './helpers/renderer.mjs';

function renderHtml(component, props, slots) {
    return renderToString(createSSRApp({ render: () => h(component, props, slots) }));
}

// BaseTooltip listens on the document and window while visible; the test renderer has no DOM.
function stubBrowser() {
    const previous = { document: globalThis.document, window: globalThis.window };
    const noop = () => {};
    globalThis.document = { addEventListener: noop, removeEventListener: noop, documentElement: { clientWidth: 1024, clientHeight: 768 } };
    globalThis.window = { addEventListener: noop, removeEventListener: noop, innerWidth: 1024, innerHeight: 768 };
    return () => {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) delete globalThis[key];
            else globalThis[key] = value;
        }
    };
}

function mount(t, render) {
    const restoreBrowser = stubBrowser();
    const harness = createTestRenderer();
    const root = harness.node('root');
    const app = harness.renderer.createApp({ render });
    app.mount(root);
    // Unmount while the browser stubs are still in place.
    t.after(() => {
        app.unmount();
        restoreBrowser();
    });
    return { ...harness, root };
}

const textOf = (element) => element.text + element.childNodes.map(textOf).join('');
const tooltipsIn = ({ body, findAll }) => findAll('div', body).filter((element) => element.props.class === 'tooltip');

async function hover(trigger) {
    trigger.props.onPointerenter({ pointerType: 'mouse' });
    await sleep(450);
    await nextTick();
}

test('icon button renders no native title and keeps its accessible name', async () => {
    for (const props of [{ label: 'Pan' }, { label: 'Pan', title: 'Pan the canvas', hint: 'Hold Space' }]) {
        const html = await renderHtml(BaseIconButton, props, { default: () => h('svg') });
        assert.doesNotMatch(html, /\btitle=/);
        assert.match(html, /aria-label="Pan"/);
        assert.equal((html.match(/<button\b/g) ?? []).length, 1);
    }
});

test('icon button forwards attributes to the button and exposes focus and bounds', async (t) => {
    const clicks = [];
    let instance;
    const { root, findAll } = mount(t, () => h(BaseIconButton, {
        ref: (value) => { instance = value; },
        label: 'Save',
        class: 'consumer-class',
        disabled: true,
        type: 'submit',
        'data-consumer': 'save',
        onClick: () => clicks.push('click'),
    }));

    const [button] = findAll('button', root);
    assert.ok(button.props.class.includes('consumer-class'));
    assert.equal(button.props.disabled, true);
    assert.equal(button.props.type, 'submit');
    assert.equal(button.props['data-consumer'], 'save');
    assert.equal(button.props['aria-label'], 'Save');
    assert.equal(button.props.title, undefined);
    button.props.onClick();
    assert.deepEqual(clicks, ['click']);

    // Nothing leaks onto the tooltip wrapper.
    const wrapper = root.children[0];
    assert.equal(wrapper.props.class, 'tooltip-root');
    assert.equal(wrapper.props['data-consumer'], undefined);

    instance.focus();
    assert.equal(button.focused, true);
    assert.equal(typeof instance.getBoundingClientRect, 'function');
});

test('icon button tooltip shows the label heading with an optional hint', async (t) => {
    const harness = mount(t, () => [
        h(BaseIconButton, { label: 'Pan', hint: 'Hold Space to drag' }),
        h(BaseIconButton, { label: 'Zoom', title: 'Zoom the canvas' }),
    ]);
    const [pan, zoom] = harness.root.children;

    await hover(pan);
    let [tooltip] = tooltipsIn(harness);
    assert.equal(tooltip.children.find((child) => child.props.class === 'tooltip__heading').text, 'Pan');
    assert.equal(tooltip.children.find((child) => child.props.class === 'tooltip__hint').text, 'Hold Space to drag');
    pan.props.onPointerleave();
    await nextTick();
    assert.equal(tooltipsIn(harness).length, 0);

    await hover(zoom);
    [tooltip] = tooltipsIn(harness);
    assert.match(textOf(tooltip), /^Zoom the canvas$/);
    assert.equal(tooltip.children.filter((child) => child.tag === 'div').length, 0);
});

test('icon button tooltip slot replaces the tooltip content', async (t) => {
    const harness = mount(t, () => h(BaseIconButton, { label: 'Save', hint: 'ignored' }, {
        tooltip: () => h('kbd', 'Ctrl+S'),
    }));

    await hover(harness.root.children[0]);
    const [tooltip] = tooltipsIn(harness);
    assert.equal(tooltip.children.find((child) => child.tag === 'kbd').text, 'Ctrl+S');
    assert.doesNotMatch(textOf(tooltip), /Save|ignored/);
});

test('tooltip text-only rendering is unchanged and a hint adds a secondary line', async (t) => {
    const harness = mount(t, () => [
        h(BaseTooltip, { text: 'Plain', delay: 0 }, () => h('button', 'a')),
        h(BaseTooltip, { text: 'Heading', hint: 'Secondary', delay: 0 }, () => h('button', 'b')),
        h(BaseTooltip, { text: 'Heading', hint: 'Secondary', delay: 0 }, {
            default: () => h('button', 'c'),
            content: () => h('em', 'Custom'),
        }),
    ]);
    const [plain, withHint, withSlot] = harness.root.children;

    plain.props.onPointerenter({ pointerType: 'mouse' });
    await sleep(20);
    let [tooltip] = tooltipsIn(harness);
    assert.deepEqual(tooltip.children.map((child) => child.tag), ['span']);
    assert.equal(textOf(tooltip), 'Plain');
    plain.props.onPointerleave();
    await nextTick();

    withHint.props.onPointerenter({ pointerType: 'mouse' });
    await sleep(20);
    [tooltip] = tooltipsIn(harness);
    assert.deepEqual(tooltip.children.filter((child) => child.tag === 'div').map((child) => child.text), ['Heading', 'Secondary']);
    withHint.props.onPointerleave();
    await nextTick();

    withSlot.props.onPointerenter({ pointerType: 'mouse' });
    await sleep(20);
    [tooltip] = tooltipsIn(harness);
    assert.equal(tooltip.children.filter((child) => child.tag === 'div').length, 0);
    assert.equal(textOf(tooltip), 'Custom');
});

test('tooltip stays hidden without text or a content slot', async (t) => {
    const harness = mount(t, () => h(BaseTooltip, { delay: 0 }, () => h('button', 'x')));
    harness.root.children[0].props.onPointerenter({ pointerType: 'mouse' });
    await sleep(20);
    assert.equal(tooltipsIn(harness).length, 0);
});

test('menu select renders no native titles and tooltips only options that have a title', async (t) => {
    const options = [
        { value: 'light', label: 'Light', title: 'Always use the light theme' },
        { value: 'dark', label: 'Dark' },
    ];
    const html = await renderHtml(BaseMenuSelect, { label: 'Theme', options, modelValue: 'light', title: 'Switch theme' });
    assert.doesNotMatch(html, /\btitle=/);

    const harness = mount(t, () => h(BaseMenuSelect, { label: 'Theme', options, modelValue: 'light', title: 'Switch theme' }));
    const { root, findAll } = harness;

    await hover(root.children[0].children[0]);
    assert.equal(textOf(tooltipsIn(harness)[0]), 'Switch theme');

    findAll('button', root)[0].props.onClick();
    await sleep(20);
    const radios = findAll('button', root).filter((button) => button.props.role === 'radio');
    assert.equal(radios.length, 2);
    assert.ok(radios.every((radio) => radio.props.title === undefined));

    await hover(radios[0].parent);
    assert.equal(tooltipsIn(harness).map(textOf).join('|'), 'Always use the light theme');
    radios[0].parent.props.onPointerleave();
    await nextTick();

    await hover(radios[1].parent);
    assert.equal(tooltipsIn(harness).length, 0);
});
