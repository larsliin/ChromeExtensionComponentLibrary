import assert from 'node:assert/strict';
import test from 'node:test';
import { createSSRApp, h, nextTick, shallowRef } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { BaseInput } from '../dist/index.js';
import { createTestRenderer } from './helpers/renderer.mjs';

test('plain input forwards native attributes without autocomplete semantics', async () => {
    const html = await renderToString(createSSRApp({
        render: () => h(BaseInput, {
            modelValue: 'Custom text',
            id: 'name',
            name: 'name',
            placeholder: 'Name',
            'aria-label': 'Name',
            required: true,
            maxlength: 30,
            class: 'consumer-input',
            style: { width: '180px' },
        }),
    }));
    assert.match(html, /<input\b[^>]*id="name"[^>]*name="name"/);
    assert.match(html, /<input\b[^>]*class="consumer-input base-input"/);
    assert.match(html, /placeholder="Name"/);
    assert.match(html, /aria-label="Name"/);
    assert.match(html, /required/);
    assert.match(html, /maxlength="30"/);
    assert.match(html, /value="Custom text"/);
    assert.doesNotMatch(html, /role="combobox"|role="listbox"|aria-expanded|aria-autocomplete/);
});

function mountInput(t, initialProps = {}) {
    const { renderer, node, listeners, findAll: findNodes } = createTestRenderer();
    const model = shallowRef('');
    const props = shallowRef({
        autocomplete: true,
        items: ['Chrome', 'Chromium', 'Firefox'],
        'aria-label': 'Browser',
        ...initialProps,
    });
    const root = node('root');
    let instance;
    const app = renderer.createApp({
        render: () => h(BaseInput, {
            ...props.value,
            modelValue: model.value,
            'onUpdate:modelValue': (value) => { model.value = value; },
            ref: (value) => { instance = value; },
        }),
    });
    app.mount(root);
    t.after(() => app.unmount());
    const findAll = (tag) => findNodes(tag, root);
    const input = findAll('input')[0];
    return {
        model, props, input,
        listeners,
        options: () => findAll('li'),
        panel: () => findAll('ul')[0],
        focus: () => instance.focus(),
        async type(value) {
            input.props.onInput({ target: { value } });
            await nextTick();
        },
        async key(key, extra = {}) {
            const event = {
                key, prevented: false, stopped: false,
                preventDefault() { this.prevented = true; },
                stopPropagation() { this.stopped = true; },
                ...extra,
            };
            input.props.onKeydown(event);
            await nextTick();
            return event;
        },
    };
}

test('typing filters strings case-insensitively and retains arbitrary text on blur', async (t) => {
    const field = mountInput(t);
    field.input.props.onFocus();
    await nextTick();
    assert.deepEqual(field.options().map((option) => option.text), ['Chrome', 'Chromium', 'Firefox']);
    assert.equal(field.input.props['aria-expanded'], true);
    assert.equal(field.input.props['aria-controls'], field.panel().props.id);
    assert.equal(field.panel().props['aria-label'], 'Browser');
    assert.equal(field.input.props['aria-activedescendant'], undefined);
    await field.type('HRO');
    assert.deepEqual(field.options().map((option) => option.text), ['Chrome', 'Chromium']);
    await field.type('My own browser');
    assert.equal(field.panel(), undefined);
    assert.equal(field.input.props['aria-expanded'], false);
    assert.equal((await field.key('Escape')).prevented, false);
    field.input.props.onBlur();
    await nextTick();
    assert.equal(field.model.value, 'My own browser');
    field.focus();
    assert.equal(field.input.focused, true);
});

test('plain input updates the string model but never opens suggestions', async (t) => {
    const field = mountInput(t, { autocomplete: false });
    field.input.props.onFocus();
    await field.type('Chrome');
    assert.equal(field.model.value, 'Chrome');
    assert.equal(field.panel(), undefined);
    assert.equal((await field.key('ArrowDown')).prevented, false);
});

test('keyboard navigation only commits a highlighted option and preserves text editing', async (t) => {
    const field = mountInput(t);
    field.input.props.onFocus();
    await nextTick();
    assert.equal((await field.key('Enter')).prevented, false);
    assert.equal((await field.key('Home')).prevented, false);
    assert.equal((await field.key('End')).prevented, false);
    assert.equal((await field.key('ArrowDown')).prevented, true);
    assert.equal(field.model.value, '');
    assert.equal(field.options()[0].props['aria-selected'], true);
    assert.equal(field.input.props['aria-activedescendant'], field.options()[0].props.id);
    assert.equal(field.options()[0].scrolled, true);
    await field.key('ArrowUp');
    assert.equal(field.options()[2].props['aria-selected'], true);
    assert.equal((await field.key('Enter')).prevented, true);
    assert.equal(field.model.value, 'Firefox');
    assert.equal(field.panel(), undefined);
    assert.equal(field.input.focused, true);
    assert.equal((await field.key('Enter')).prevented, false);
});

test('Escape and Tab dismiss without committing, and typing or click can reopen', async (t) => {
    const field = mountInput(t);
    await field.type('chr');
    await field.key('ArrowDown');
    const escape = await field.key('Escape');
    assert.equal(escape.prevented, true);
    assert.equal(escape.stopped, true);
    assert.equal(field.panel(), undefined);
    assert.equal(field.model.value, 'chr');
    field.input.props.onClick();
    await nextTick();
    assert.equal(field.options().length, 2);
    await field.key('ArrowUp');
    assert.equal((await field.key('Tab')).prevented, false);
    assert.equal(field.panel(), undefined);
    assert.equal(field.model.value, 'chr');
    await field.type('chro');
    assert.equal(field.options().length, 2);
    field.input.props.onBlur();
    await nextTick();
    assert.equal(field.panel(), undefined);
});

test('pointer selection preserves focus and duplicate strings get distinct option IDs', async (t) => {
    const field = mountInput(t, { items: ['Same', 'Same', 'Other'] });
    field.input.props.onFocus();
    await nextTick();
    const options = field.options();
    assert.equal(new Set(options.map((option) => option.props.id)).size, 3);
    let prevented = false;
    options[1].props.onPointerdown({ preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    options[1].props.onClick();
    await nextTick();
    assert.equal(field.model.value, 'Same');
    assert.equal(field.input.focused, true);
    assert.equal(field.panel(), undefined);
});

test('dynamic model/items changes invalidate the highlight without selecting stale data', async (t) => {
    const field = mountInput(t);
    field.input.props.onFocus();
    await field.key('ArrowUp');
    field.props.value = { ...field.props.value, items: ['Brave'] };
    await nextTick();
    assert.equal(field.input.props['aria-activedescendant'], undefined);
    assert.equal((await field.key('Enter')).prevented, false);
    assert.equal(field.model.value, '');
    await field.key('ArrowDown');
    field.model.value = 'ra';
    await nextTick();
    assert.equal(field.input.props['aria-activedescendant'], undefined);
    assert.equal(field.input.props.value, 'ra');
    await field.type('');
    field.props.value = { ...field.props.value, items: [] };
    await nextTick();
    assert.equal(field.panel(), undefined);
    assert.equal((await field.key('ArrowDown')).prevented, false);
});

test('disabled, readonly, and autocomplete changes close and gate suggestions', async (t) => {
    for (const flag of ['disabled', 'readonly', 'autocomplete']) {
        const field = mountInput(t);
        field.input.props.onFocus();
        await field.key('ArrowDown');
        field.props.value = { ...field.props.value, [flag]: flag !== 'autocomplete' };
        await nextTick();
        assert.equal(field.panel(), undefined);
        assert.equal(field.input.props['aria-activedescendant'], undefined);
        assert.equal((await field.key('ArrowDown')).prevented, false);
        if (flag !== 'autocomplete') {
            assert.equal(field.input.props[flag], true);
            await field.type('ignored');
            assert.equal(field.model.value, '');
        }
    }
});

test('IME composition does not select or publish intermediate text', async (t) => {
    const field = mountInput(t, { items: ['日本語'] });
    field.input.props.onFocus();
    await field.key('ArrowDown');
    assert.equal((await field.key('Enter', { isComposing: true })).prevented, false);
    assert.equal((await field.key('Enter', { keyCode: 229 })).prevented, false);
    field.input.props.onCompositionstart();
    await field.type('に');
    assert.equal(field.model.value, '');
    assert.equal(field.panel(), undefined);
    assert.equal((await field.key('Enter')).prevented, false);
    field.input.props.onCompositionend({ target: { value: '日本' } });
    await nextTick();
    assert.equal(field.model.value, '日本');
    assert.equal(field.options().length, 1);
    assert.equal(field.input.props['aria-activedescendant'], undefined);
});

test('instances have independent control IDs and suggestion text stays literal', async (t) => {
    const html = await renderToString(createSSRApp({
        render: () => [h(BaseInput, { autocomplete: true }), h(BaseInput, { autocomplete: true })],
    }));
    const ids = [...html.matchAll(/<input id="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(ids.length, 2);
    assert.equal(new Set(ids).size, 2);
    const field = mountInput(t, { items: ['<img src=x onerror=alert(1)>'] });
    field.input.props.onFocus();
    await nextTick();
    assert.equal(field.options()[0].text, '<img src=x onerror=alert(1)>');
    assert.equal(field.options()[0].props.innerHTML, undefined);
});

test('suggestion lists reuse native labels or explicit labelledby relationships', async (t) => {
    const nativeLabel = mountInput(t, { 'aria-label': undefined });
    nativeLabel.input.labels = [{ textContent: 'Native browser label' }];
    nativeLabel.input.props.onFocus();
    await nextTick();
    assert.equal(nativeLabel.panel().props['aria-label'], 'Native browser label');

    const labelledBy = mountInput(t, { 'aria-labelledby': 'browser-label' });
    labelledBy.input.props.onFocus();
    await nextTick();
    assert.equal(labelledBy.panel().props['aria-labelledby'], 'browser-label');
});

test('outside pointers dismiss even without blur and release the document listener', async (t) => {
    const field = mountInput(t);
    field.input.props.onFocus();
    await nextTick();
    field.listeners.get('pointerdown')({ composedPath: () => [field.input, field.input.parent] });
    await nextTick();
    assert.equal(field.options().length, 3);
    field.listeners.get('pointerdown')({ composedPath: () => [] });
    await nextTick();
    assert.equal(field.panel(), undefined);
    assert.equal(field.listeners.has('pointerdown'), false);
});
