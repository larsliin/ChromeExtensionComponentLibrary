import assert from 'node:assert/strict';
import test from 'node:test';
import { createSSRApp, h, nextTick, shallowRef } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { BaseButtonToggle } from '../dist/index.js';
import { createTestRenderer } from './helpers/renderer.mjs';

const options = [
    { value: 'list', label: 'List' },
    { value: 'grid', label: 'Grid', title: 'Grid layout' },
    { value: 'compact', label: 'Compact', disabled: true },
];

test('text toggle renders one required selection with radio semantics and no buttons or icons', async () => {
    const html = await renderToString(createSSRApp({
        render: () => h(BaseButtonToggle, { modelValue: 'grid', options, label: 'Layout', name: 'layout' }),
    }));
    assert.match(html, /role="radiogroup" aria-label="Layout"/);
    assert.equal((html.match(/type="radio"/g) ?? []).length, 3);
    assert.equal((html.match(/name="layout"/g) ?? []).length, 3);
    assert.equal((html.match(/\schecked(?:\s|>)/g) ?? []).length, 1);
    assert.match(html, /value="grid" checked/);
    assert.match(html, /title="Grid layout"/);
    assert.match(html, /value="compact" disabled required/);
    assert.doesNotMatch(html, /<button\b|<i\b/);
});

test('independent groups get distinct native names and render labels as text', async () => {
    const html = await renderToString(createSSRApp({
        render: () => ['First', 'Second'].map((label) => h(BaseButtonToggle, {
            label, modelValue: 'one', options: [{ value: 'one', label: '<img src=x>' }],
        })),
    }));
    const names = [...html.matchAll(/name="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(names).size, 2);
    assert.match(html, /&lt;img src=x&gt;/);
    assert.doesNotMatch(html, /<img\b/);
});

function mountToggle(t) {
    const { renderer, node, findAll } = createTestRenderer();
    const model = shallowRef('list');
    const disabled = shallowRef(false);
    const updates = [];
    const root = node('root');
    const app = renderer.createApp({
        render: () => h(BaseButtonToggle, {
            options, label: 'Layout', disabled: disabled.value, modelValue: model.value,
            'onUpdate:modelValue': (value) => { updates.push(value); model.value = value; },
        }),
    });
    app.mount(root);
    t.after(() => app.unmount());
    return { model, disabled, updates, radios: () => findAll('input', root) };
}

test('selection updates the model and parent changes keep native checked states synchronized', async (t) => {
    const field = mountToggle(t);
    field.radios()[1].props.onChange({ target: { checked: true } });
    await nextTick();
    assert.equal(field.model.value, 'grid');
    assert.equal(field.radios()[0].props.checked, false);
    assert.equal(field.radios()[1].props.checked, true);
    field.radios()[1].props.onChange({ target: { checked: true } });
    assert.deepEqual(field.updates, ['grid']);
    field.radios()[1].props.onChange({ target: { checked: false } });
    assert.equal(field.model.value, 'grid');
    field.model.value = 'list';
    await nextTick();
    assert.equal(field.radios()[0].props.checked, true);
    assert.equal(field.radios()[1].props.checked, false);
});

test('disabled options and groups cannot change the selection', async (t) => {
    const field = mountToggle(t);
    field.radios()[2].props.onChange({ target: { checked: true } });
    assert.equal(field.model.value, 'list');
    field.disabled.value = true;
    await nextTick();
    assert.ok(field.radios().every((radio) => radio.props.disabled));
    field.radios()[1].props.onChange({ target: { checked: true } });
    assert.equal(field.model.value, 'list');
    assert.deepEqual(field.updates, []);
});

