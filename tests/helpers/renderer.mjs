import { createRenderer, markRaw } from 'vue';

export function createTestRenderer() {
    const listeners = new Map();
    const ownerDocument = {
        addEventListener: (name, listener) => listeners.set(name, listener),
        removeEventListener: (name) => listeners.delete(name),
    };
    const node = (tag, text = '') => markRaw({
        tag, text, props: {}, childNodes: [], parent: null, ownerDocument,
        get children() { return this.childNodes.filter((child) => !child.tag.startsWith('#')); },
        focus() { this.focused = true; },
        querySelectorAll() { return []; },
        getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
        scrollIntoView() { this.scrolled = true; },
    });
    // Teleport target for `<Teleport to="body">`.
    const body = node('body');
    const renderer = createRenderer({
        querySelector: () => body,
        createElement: (tag) => node(tag),
        createText: (text) => node('#text', text),
        createComment: (text) => node('#comment', text),
        setText: (element, text) => { element.text = text; },
        setElementText: (element, text) => { element.text = text; element.childNodes = []; },
        patchProp: (element, key, _previous, value) => { element.props[key] = value; },
        insert(element, parent, anchor = null) {
            if (element.parent) element.parent.childNodes.splice(element.parent.childNodes.indexOf(element), 1);
            const index = anchor ? parent.childNodes.indexOf(anchor) : parent.childNodes.length;
            parent.childNodes.splice(index, 0, element);
            element.parent = parent;
        },
        remove(element) {
            element.parent.childNodes.splice(element.parent.childNodes.indexOf(element), 1);
            element.parent = null;
        },
        parentNode: (element) => element.parent,
        nextSibling: (element) => element.parent?.childNodes[element.parent.childNodes.indexOf(element) + 1] ?? null,
    });
    function findAll(tag, element) {
        return [
            ...(element.tag === tag ? [element] : []),
            ...element.childNodes.flatMap((child) => findAll(tag, child)),
        ];
    }
    return { renderer, node, body, listeners, findAll };
}
