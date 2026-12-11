import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faArrowUp } from '@fortawesome/free-solid-svg-icons';
import widgets from '../data/widgets.json';
import Widget from '../Widgets/Widget';

export default function WidgetPage({ page, pages, layout, editing, updateLayout, filterWords }) {
    const pageWidgets = layout.filter((widget) => widget.page === page.id);

    function updateWidget(id, changes) {
        const updated = layout.find((widget) => widget.id === id);
        if (changes.page && changes.page !== updated.page) {
            updateLayout([...layout.filter((widget) => widget.id !== id), { ...updated, ...changes }]);
        } else {
            updateLayout(layout.map((widget) => widget.id === id ? { ...widget, ...changes } : widget));
        }
    }

    function moveWidget(id, targetId) {
        const from = layout.findIndex((widget) => widget.id === id && widget.page === page.id);
        const to = layout.findIndex((widget) => widget.id === targetId && widget.page === page.id);
        if (from < 0 || to < 0 || from === to) return;
        const next = [...layout];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        updateLayout(next);
    }

    return (
        <div className="wrapper mt-4 container-fluid">
            {page.heading}
            {editing && <p>Drag a widget by its handle, or use the move buttons. Changes are saved in this browser.</p>}
            <div className="row">
                {pageWidgets.map((placement, index) => {
                    const config = widgets[placement.id];
                    return (
                        <div
                            key={placement.id}
                            className={`widget-placement col-12 col-md-${placement.columns}`}
                            data-widget-id={placement.id}
                            onDragOver={editing ? (event) => event.preventDefault() : undefined}
                            onDrop={editing ? (event) => {
                                event.preventDefault();
                                moveWidget(event.dataTransfer.getData('text/plain'), placement.id);
                            } : undefined}
                        >
                            {editing && (
                                <div className="widget-editor">
                                    <div className="widget-editor-heading">
                                        <span
                                            className="widget-drag-handle"
                                            draggable
                                            onDragStart={(event) => {
                                                event.dataTransfer.effectAllowed = 'move';
                                                event.dataTransfer.setData('text/plain', placement.id);
                                            }}
                                            aria-hidden="true"
                                            title={`Drag ${config.title}`}
                                        >&#x2630;</span>
                                        <strong>{config.title}</strong>
                                        <button type="button" onClick={() => moveWidget(placement.id, pageWidgets[index - 1].id)} disabled={index === 0} aria-label={`Move ${config.title} earlier`}><FontAwesomeIcon icon={faArrowUp} aria-hidden="true" /></button>
                                        <button type="button" onClick={() => moveWidget(placement.id, pageWidgets[index + 1].id)} disabled={index === pageWidgets.length - 1} aria-label={`Move ${config.title} later`}><FontAwesomeIcon icon={faArrowDown} aria-hidden="true" /></button>
                                    </div>
                                    <div className="widget-editor-fields">
                                        <label>Page
                                            <select aria-label={`${config.title} page`} value={placement.page} onChange={(event) => updateWidget(placement.id, { page: event.target.value })}>
                                                {pages.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                                            </select>
                                        </label>
                                        <label>Columns
                                            <select aria-label={`${config.title} columns`} value={placement.columns} onChange={(event) => updateWidget(placement.id, { columns: Number(event.target.value) })}>
                                                {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                                            </select>
                                        </label>
                                        {!config.display && <label>Desktop slides
                                            <select aria-label={`${config.title} desktop slides`} value={placement.slides} onChange={(event) => updateWidget(placement.id, { slides: Number(event.target.value) })}>
                                                {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                                            </select>
                                        </label>}
                                        {!config.display && <label>
                                            <input type="checkbox" aria-label={`${config.title} show featured images`}
                                                checked={placement.showFeaturedImages ?? config.showFeaturedImages ?? true}
                                                onChange={(event) => updateWidget(placement.id, { showFeaturedImages: event.target.checked })} />
                                            Show featured images
                                        </label>}
                                    </div>
                                </div>
                            )}
                            <Widget id={placement.id} slidesper={placement.slides} showFeaturedImages={placement.showFeaturedImages} filterWords={filterWords} />
                        </div>
                    );
                })}
            </div>
            {editing && pageWidgets.length === 0 && <p>No widgets on this page. Move one here using its Page setting.</p>}
        </div>
    );
}
