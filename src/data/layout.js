import defaults from './layout.json';

export const LAYOUT_STORAGE_KEY = 'dashboard.layout.v1';

export function readLayout() {
    try {
        const stored = localStorage.getItem(LAYOUT_STORAGE_KEY);
        if (stored === null) return { widgets: defaults.widgets, error: '' };
        const saved = JSON.parse(stored);
        if (!Array.isArray(saved)) throw new Error('Saved layout must be an array');

        const ids = new Set(defaults.widgets.map((widget) => widget.id));
        const pages = new Set(defaults.pages.map((page) => page.id));
        const seen = new Set();
        const widgets = [];
        for (const widget of saved) {
            if (!widget || typeof widget.id !== 'string') throw new Error('Invalid saved widget');
            if (!ids.has(widget.id)) continue;
            if (seen.has(widget.id) || !pages.has(widget.page) ||
                !Number.isInteger(widget.columns) || widget.columns < 1 || widget.columns > 12 ||
                !Number.isInteger(widget.slides) || widget.slides < 1 || widget.slides > 12 ||
                ('showFeaturedImages' in widget && typeof widget.showFeaturedImages !== 'boolean')) {
                throw new Error(`Invalid saved layout for ${widget.id}`);
            }
            seen.add(widget.id);
            widgets.push({
                id: widget.id, page: widget.page, columns: widget.columns, slides: widget.slides,
                ...('showFeaturedImages' in widget ? { showFeaturedImages: widget.showFeaturedImages } : {})
            });
        }
        return { widgets: [...widgets, ...defaults.widgets.filter((widget) => !seen.has(widget.id))], error: '' };
    } catch (error) {
        console.error('Unable to load saved widget layout:', error);
        return { widgets: defaults.widgets, error: 'Unable to load your saved layout. Defaults are shown; changes will replace the saved layout.' };
    }
}

export function saveLayout(widgets) {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(widgets));
}
