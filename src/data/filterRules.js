export const DEFAULT_FILTER_WORDS = ['Christmas', 'Trans', 'Horoscope', 'LGBTQ'];
export const FILTER_STORAGE_KEY = 'dashboard.filters.v2';
export const LEGACY_FILTER_STORAGE_KEY = 'dashboard.filters.v1';

export function readFilters() {
    try {
        const stored = localStorage.getItem(FILTER_STORAGE_KEY);
        const legacy = stored === null ? localStorage.getItem(LEGACY_FILTER_STORAGE_KEY) : null;
        if (stored === null && legacy === null) return { words: [...DEFAULT_FILTER_WORDS], error: '' };
        const words = JSON.parse(stored === null ? legacy : stored);
        if (!Array.isArray(words) || words.some((word) => typeof word !== 'string' || !word.trim())) {
            throw new Error('Invalid saved filters');
        }
        const combined = stored === null ? [...DEFAULT_FILTER_WORDS, ...words] : words;
        const seen = new Set();
        return {
            words: combined.map((word) => word.trim()).filter((word) => {
                const normalized = word.toLowerCase();
                if (seen.has(normalized)) return false;
                seen.add(normalized);
                return true;
            }),
            error: ''
        };
    } catch (error) {
        console.error('Unable to load saved content filters:', error);
        return { words: [...DEFAULT_FILTER_WORDS], error: 'Unable to load your saved filters. Default filters are active; changes will replace the saved filters.' };
    }
}

export function saveFilters(words) {
    localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(words));
}

export function compileFilterRules(words) {
    return words.map((word) => {
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(^|[^\\p{L}\\p{N}\\p{M}_])${escaped}(?=$|[^\\p{L}\\p{N}\\p{M}_])`, 'iu');
    });
}

function textContent(value) {
    const template = document.createElement('template');
    template.innerHTML = value;
    const blocks = new Set(['BR', 'DIV', 'P', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'ARTICLE', 'BLOCKQUOTE']);
    function collect(node) {
        if (node.nodeType === 3) return node.nodeValue;
        if (node.nodeType === 1 && ['SCRIPT', 'STYLE', 'TEMPLATE'].includes(node.tagName)) return '';
        const content = Array.from(node.childNodes, collect).join('');
        return blocks.has(node.tagName) ? ` ${content} ` : content;
    }
    return collect(template.content);
}

export function matchesFilter(item, rules) {
    const description = item.filterDescription ?? item.description;
    const fields = [item.title, item.term, item.thing];
    if (typeof description === 'string') fields.push(textContent(description));
    return fields.some((value) => typeof value === 'string' && rules.some((rule) => rule.test(value)));
}