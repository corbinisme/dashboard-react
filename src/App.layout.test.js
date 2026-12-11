import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import defaults from './data/layout.json';
import widgets from './data/widgets.json';
import { LAYOUT_STORAGE_KEY } from './data/layout';
import { FILTER_STORAGE_KEY } from './data/filterRules';

vi.mock('./Widgets/Widget', () => ({
    default: ({ id, slidesper, showFeaturedImages, filterWords }) => <div data-testid={`widget-${id}`} data-slides={slidesper} data-images={String(showFeaturedImages ?? widgets[id].showFeaturedImages)} data-filters={filterWords.join('|')}>{id}</div>
}));

beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
});

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
});

function order(container) {
    return [...container.querySelectorAll('[data-widget-id]')].map((element) => element.dataset.widgetId);
}

test('default placements cover every defined widget exactly once on a known page', () => {
    const ids = defaults.widgets.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(Object.keys(widgets).sort());
    for (const item of defaults.widgets) {
        expect(defaults.pages.some((page) => page.id === item.page)).toBe(true);
        expect(item.columns).toBeGreaterThanOrEqual(1);
        expect(item.columns).toBeLessThanOrEqual(12);
        expect(item.slides).toBeGreaterThanOrEqual(1);
        expect(item.slides).toBeLessThanOrEqual(12);
    }
});

test('edits, moves, and restores a layout across page navigation and reload', () => {
    const { container, unmount } = render(<App />);
    expect(order(container)).toEqual(defaults.widgets.filter((item) => item.page === 'happy').map((item) => item.id));
    expect(screen.queryByLabelText('Fox Good widget columns')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    fireEvent.change(screen.getByLabelText('Fox Good widget columns'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Fox Good widget desktop slides'), { target: { value: '2' } });
    expect(screen.getByLabelText('Fox Good widget show featured images')).toBeChecked();
    fireEvent.click(screen.getByLabelText('Fox Good widget show featured images'));
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-images', 'false');
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-slides', '2');
    expect(container.querySelector('[data-widget-id="foxGood"]')).toHaveClass('col-md-4');
    fireEvent.click(screen.getByRole('button', { name: 'Move Fox Good widget earlier' }));
    expect(order(container).slice(0, 2)).toEqual(['foxGood', 'bibleVOD']);
    fireEvent.change(screen.getByLabelText('Fox Good widget page'), { target: { value: 'educational' } });
    expect(screen.queryByTestId('widget-foxGood')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Educational' }));
    expect(screen.getByTestId('widget-foxGood')).toBeInTheDocument();
    expect(screen.getByLabelText('Fox Good widget page')).toHaveValue('educational');
    expect(screen.getByLabelText('Fox Good widget show featured images')).not.toBeChecked();
    expect(order(container).at(-1)).toBe('foxGood');
    fireEvent.click(screen.getByRole('button', { name: 'Done editing' }));
    expect(screen.queryByLabelText('Fox Good widget page')).not.toBeInTheDocument();

    unmount();
    const reloaded = render(<App />);
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-slides', '2');
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-images', 'false');
    expect(reloaded.container.querySelector('[data-widget-id="foxGood"]')).toHaveClass('col-md-4');
    expect(order(reloaded.container).at(-1)).toBe('foxGood');
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    fireEvent.click(screen.getByLabelText('Fox Good widget show featured images'));
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-images', 'true');
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY)).find((item) => item.id === 'foxGood').showFeaturedImages).toBe(true);
});

test('dragging a handle rearranges and saves widget order', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    const data = {};
    const dataTransfer = {
        setData: (type, value) => { data[type] = value; },
        getData: (type) => data[type],
        effectAllowed: ''
    };
    const source = container.querySelector('[data-widget-id="sunnySkyz"]');
    const target = container.querySelector('[data-widget-id="bibleVOD"]');
    fireEvent.dragStart(within(source).getByTitle('Drag SunnySkyz widget'), { dataTransfer });
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });
    expect(order(container).slice(0, 3)).toEqual(['sunnySkyz', 'bibleVOD', 'foxGood']);
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY))[0].id).toBe('sunnySkyz');
});

test('adds newly defined widgets and ignores removed widgets in saved layouts', () => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify([
        { id: 'good', page: 'educational', columns: 4, slides: 2 },
        { id: 'removed', page: 'happy', columns: 12, slides: 1 }
    ]));
    const { container } = render(<App />);
    expect(order(container)).toContain('bibleVOD');
    expect(order(container)).not.toContain('good');
    fireEvent.click(screen.getByRole('link', { name: 'Educational' }));
    expect(order(container)[0]).toBe('good');
    expect(container.querySelector('[data-widget-id="good"]')).toHaveClass('col-md-4');
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    expect(screen.getByLabelText('Good widget show featured images')).toBeChecked();
});

test('reports invalid saved data and does not overwrite it on load', () => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, '{bad');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load your saved layout');
    expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe('{bad');
    expect(screen.getByTestId('widget-bibleVOD')).toBeInTheDocument();
});

test('reports a storage write failure while keeping the current edit visible', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage disabled'); });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    fireEvent.change(screen.getByLabelText('Fox Good widget columns'), { target: { value: '4' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to save your layout');
    expect(container.querySelector('[data-widget-id="foxGood"]')).toHaveClass('col-md-4');
});

test('adds, restores, and removes personal content filters', () => {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    fireEvent.change(screen.getByLabelText('Add a filter'), { target: { value: '  Snow  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-filters', 'Christmas|Trans|Horoscope|LGBTQ|Snow');
    expect(JSON.parse(localStorage.getItem(FILTER_STORAGE_KEY))).toEqual(['Snow']);
    fireEvent.change(screen.getByLabelText('Add a filter'), { target: { value: 'sNow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('alert')).toHaveTextContent('already in the list');

    unmount();
    render(<App />);
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-filters', 'Christmas|Trans|Horoscope|LGBTQ|Snow');
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove filter Snow' }));
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-filters', 'Christmas|Trans|Horoscope|LGBTQ');
    expect(JSON.parse(localStorage.getItem(FILTER_STORAGE_KEY))).toEqual([]);
});

test('reports filter storage failures without overwriting invalid saved data', () => {
    localStorage.setItem(FILTER_STORAGE_KEY, '{bad');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load your saved filters');
    expect(localStorage.getItem(FILTER_STORAGE_KEY)).toBe('{bad');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage disabled'); });
    fireEvent.click(screen.getByRole('button', { name: 'Edit layout' }));
    fireEvent.change(screen.getByLabelText('Add a filter'), { target: { value: 'Snow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to save your filters');
    expect(screen.getByTestId('widget-foxGood')).toHaveAttribute('data-filters', 'Christmas|Trans|Horoscope|LGBTQ|Snow');
});
