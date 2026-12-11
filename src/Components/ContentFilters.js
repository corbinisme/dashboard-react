import { useState } from 'react';
import { DEFAULT_FILTER_WORDS } from '../data/filterRules';

export default function ContentFilters({ words, updateFilters }) {
    const [input, setInput] = useState('');
    const [error, setError] = useState('');

    function addFilter(event) {
        event.preventDefault();
        const word = input.trim();
        if (!word) {
            setError('Enter a word or phrase.');
            return;
        }
        if ([...DEFAULT_FILTER_WORDS, ...words].some((existing) => existing.toLowerCase() === word.toLowerCase())) {
            setError('That filter is already in the list.');
            return;
        }
        updateFilters([...words, word]);
        setInput('');
        setError('');
    }

    return (
        <section className="widget-editor content-filters" aria-labelledby="content-filters-heading">
            <h2 id="content-filters-heading">Content filters</h2>
            <p>Posts with these whole words or phrases in their title or description are hidden, regardless of case.</p>
            <p>Default filters: {DEFAULT_FILTER_WORDS.join(', ')}</p>
            <form onSubmit={addFilter} className="widget-editor-fields">
                <label htmlFor="new-filter">Add a filter</label>
                <input id="new-filter" value={input} onChange={(event) => { setInput(event.target.value); setError(''); }} />
                <button type="submit">Add</button>
            </form>
            {error && <p role="alert">{error}</p>}
            {words.length > 0 && <ul>
                {words.map((word) => <li key={word}>
                    {word} <button type="button" aria-label={`Remove filter ${word}`} onClick={() => updateFilters(words.filter((item) => item !== word))}>Remove</button>
                </li>)}
            </ul>}
        </section>
    );
}
