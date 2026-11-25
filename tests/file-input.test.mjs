import assert from 'node:assert/strict';
import test from 'node:test';
import { createSSRApp, h, nextTick, shallowRef } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { BaseFileInput } from '../dist/index.js';
import { createTestRenderer } from './helpers/renderer.mjs';

test('file field preserves native labeling and constraints, and enforces single-file selection', async () => {
    const html = await renderToString(createSSRApp({
        render: () => h(BaseFileInput, {
            id: 'attachment',
            name: 'attachment',
            accept: '.json',
            required: true,
            multiple: true,
            type: 'text',
            'aria-label': 'Attachment',
            placeholder: 'Choose configuration',
        }),
    }));
    assert.match(html, /<input\b[^>]*id="attachment"/);
    assert.match(html, /<input\b[^>]*name="attachment"/);
    assert.match(html, /<input\b[^>]*accept="\.json"/);
    assert.match(html, /<input\b[^>]*required/);
    assert.match(html, /<input\b[^>]*aria-label="Attachment"/);
    assert.match(html, /<input\b[^>]*type="file"/);
    assert.doesNotMatch(html, /\smultiple(?:[=\s>])|<button\b/);
    assert.match(html, /Choose configuration/);
});

test('selected filenames are escaped and disabled fields disable both native input and clear button', async () => {
    const html = await renderToString(createSSRApp({
        render: () => h(BaseFileInput, {
            modelValue: new File(['hello'], '<img src=x>.txt'),
            disabled: true,
            clearLabel: 'Remove attachment',
            'aria-label': 'Attachment',
        }),
    }));
    assert.match(html, /&lt;img src=x&gt;\.txt/);
    assert.doesNotMatch(html, /<img\b|<input\b[^>]*\svalue=/);
    assert.match(html, /<input\b[^>]*disabled/);
    assert.match(html, /<button\b[^>]*type="button"[^>]*aria-label="Remove attachment"[^>]*disabled/);
});

function mountFileInput(t, initialProps = {}) {
    const { renderer, node, findAll } = createTestRenderer();
    const model = shallowRef(null);
    const props = shallowRef({ 'aria-label': 'Attachment', ...initialProps });
    const root = node('root');
    let instance;
    const app = renderer.createApp({
        render: () => h(BaseFileInput, {
            ...props.value,
            modelValue: model.value,
            'onUpdate:modelValue': (value) => { model.value = value; },
            ref: (value) => { instance = value; },
        }),
    });
    app.mount(root);
    t.after(() => app.unmount());
    const input = findAll('input', root)[0];
    return {
        model, props, input,
        clearButton: () => findAll('button', root)[0],
        focus: () => instance.focus(),
        async choose(file) {
            input.files = file ? [file] : [];
            input.value = file ? `C:\\fakepath\\${file.name}` : '';
            input.props.onChange({ target: input });
            await nextTick();
        },
    };
}

test('choosing, clearing, and reselecting a file synchronizes the model and native value', async (t) => {
    const field = mountFileInput(t);
    await nextTick();
    assert.equal(field.clearButton(), undefined);
    const file = new File(['{}'], 'settings.json', { type: 'application/json' });
    await field.choose(file);
    assert.equal(field.model.value, file);
    assert.equal(field.input.value, 'C:\\fakepath\\settings.json');
    const click = field.clearButton().props.onClick;
    click();
    await nextTick();
    assert.equal(field.model.value, null);
    assert.equal(field.input.value, '');
    assert.equal(field.input.focused, true);
    assert.equal(field.clearButton(), undefined);
    await field.choose(file);
    assert.equal(field.model.value, file);
    await field.choose(null);
    assert.equal(field.model.value, null);
});

test('parent resets clear the native input and exposed focus targets the picker', async (t) => {
    const field = mountFileInput(t);
    await nextTick();
    await field.choose(new File(['hello'], 'notes.txt'));
    field.model.value = null;
    await nextTick();
    assert.equal(field.input.value, '');
    assert.equal(field.clearButton(), undefined);
    field.focus();
    assert.equal(field.input.focused, true);
});

test('disabled state prevents selection updates and clearing', async (t) => {
    const field = mountFileInput(t);
    await nextTick();
    const file = new File(['hello'], 'notes.txt');
    await field.choose(file);
    field.props.value = { ...field.props.value, disabled: true };
    await nextTick();
    assert.equal(field.input.props.disabled, true);
    assert.equal(field.clearButton().props.disabled, true);
    field.clearButton().props.onClick();
    assert.equal(field.model.value, file);
    await field.choose(null);
    assert.equal(field.model.value, file);
});

test('programmatic File assignments synchronize the native file list', async (t) => {
    const original = globalThis.DataTransfer;
    globalThis.DataTransfer = class {
        files = [];
        items = { add: (file) => this.files.push(file) };
    };
    t.after(() => {
        if (original) globalThis.DataTransfer = original;
        else delete globalThis.DataTransfer;
    });
    const field = mountFileInput(t);
    await nextTick();
    const file = new File(['hello'], 'parent.txt');
    field.model.value = file;
    await nextTick();
    assert.deepEqual(field.input.files, [file]);
    assert.ok(field.clearButton());
});
