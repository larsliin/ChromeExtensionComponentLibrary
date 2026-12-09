import { createRenderer, markRaw } from 'vue';

export function createTestRenderer() {
    const listeners = new Map();
    const targets = new Map();
    const ownerDocument = {
        addEventListener: (name, listener) => listeners.set(name, listener),
        removeEventListener: (name) => listeners.delete(name),
    };
    const node = (tag, text = '') => markRaw({
        tag, text, props: {}, childNodes: [], parent: null, ownerDocument,
        get children() { return this.childNodes.filter((child) => !child.tag.startsWith('#')); },
        get firstElementChild() { return this.children[0] ?? null; },
        getAttribute(name) { return this.props[name] ?? null; },
        setAttribute(name, value) { this.props[name] = value; },
        removeAttribute(name) { delete this.props[name]; },
        closest(selector) {
            if (selector !== '[data-theme]') throw new Error(`Unsupported test selector: ${selector}`);
            for (let element = this; element; element = element.parent) {
                if (element.getAttribute('data-theme') !== null) return element;
            }
            return null;
        },
        getBoundingClientRect() { return this.rect ?? { top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0 }; },
        focus() { this.focused = true; },
        scrollIntoView() { this.scrolled = true; },
    });
    const renderer = createRenderer({
        querySelector: (selector) => targets.get(selector) ?? null,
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
    return { renderer, node, listeners, targets, findAll };
}
