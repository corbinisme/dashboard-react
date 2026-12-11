import { useEffect, useRef, useState } from 'react';

export default function ContentFilters({ words, updateFilters, saveError }) {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [error, setError] = useState('');
    const inputRef = useRef(null);
    const dialogRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        inputRef.current.focus();
        return () => {
            document.body.style.overflow = previousOverflow;
            if (previousFocus?.isConnected) previousFocus.focus();
        };
    }, [open]);

    function addFilter(event) {
        event.preventDefault();
        const word = input.trim();
        if (!word) {
            setError('Enter a word or phrase.');
            return;
        }
        if (words.some((existing) => existing.toLowerCase() === word.toLowerCase())) {
            setError('That filter is already in the list.');
            return;
        }
        updateFilters([...words, word]);
        setInput('');
        setError('');
    }

    function handleKeyDown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
        } else if (event.key === 'Tab') {
            const focusable = dialogRef.current.querySelectorAll('button:not([disabled]), input:not([disabled])');
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    }

    return (
        <div className="content-filters">
            <button type="button" className="btn btn-secondary" aria-haspopup="dialog" onClick={() => setOpen(true)}>Content filters</button>
            {!open && saveError && <div role="alert" className="alert alert-warning">{saveError}</div>}
            {open && <>
                <div className="modal-backdrop show" />
                <div className="modal show d-block" role="dialog" aria-modal="true" aria-labelledby="content-filters-heading"
                    onKeyDown={handleKeyDown} onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
                    <div className="modal-dialog modal-dialog-scrollable" ref={dialogRef}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h2 className="modal-title fs-5" id="content-filters-heading">Content filters</h2>
                                <button type="button" className="btn-close" aria-label="Close content filters" onClick={() => setOpen(false)} />
                            </div>
                            <div className="modal-body">
                                {saveError && <div role="alert" className="alert alert-warning">{saveError}</div>}
                                <p>Posts with these whole words or phrases in their title or description are hidden, regardless of case.</p>
                                <form onSubmit={addFilter} className="widget-editor-fields">
                                    <label htmlFor="new-filter">Add a filter</label>
                                    <input id="new-filter" ref={inputRef} value={input} onChange={(event) => { setInput(event.target.value); setError(''); }} />
                                    <button type="submit" className="btn btn-secondary">Add</button>
                                </form>
                                {error && <p role="alert">{error}</p>}
                                {words.length > 0 ? <ul>
                                    {words.map((word) => <li key={word}>
                                        {word} <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Remove filter ${word}`} onClick={() => {
                                            updateFilters(words.filter((item) => item !== word));
                                            inputRef.current.focus();
                                        }}>Remove</button>
                                    </li>)}
                                </ul> : <p>No content filters are active.</p>}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Done</button>
                            </div>
                        </div>
                    </div>
                </div>
            </>}
        </div>
    );
}
