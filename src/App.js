import { useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Layout from './Components/Layout';
import WidgetPage from './Components/WidgetPage';
import NoPage from './Components/NoPage';
import defaults from './data/layout.json';
import { readLayout, saveLayout } from './data/layout';
import { DEFAULT_FILTER_WORDS, readCustomFilters, saveCustomFilters } from './data/filterRules';

function App() {
  const [theme, setTheme] = useState('dark');
  const [editing, setEditing] = useState(false);
  const [layoutState, setLayoutState] = useState(readLayout);
  const [filterState, setFilterState] = useState(readCustomFilters);
  const filterWords = useMemo(() => [...DEFAULT_FILTER_WORDS, ...filterState.words], [filterState.words]);

  function updateLayout(widgets) {
    try {
      saveLayout(widgets);
      setLayoutState({ widgets, error: '' });
    } catch (error) {
      console.error('Unable to save widget layout:', error);
      setLayoutState({ widgets, error: 'Unable to save your layout in this browser. Changes may be lost on reload.' });
    }
  }

  function updateFilters(words) {
    try {
      saveCustomFilters(words);
      setFilterState({ words, error: '' });
    } catch (error) {
      console.error('Unable to save content filters:', error);
      setFilterState({ words, error: 'Unable to save your filters in this browser. Changes may be lost on reload.' });
    }
  }

  const updateTheme = (currentTheme) => setTheme(currentTheme === 'dark' ? 'light' : 'dark');

  return (
    <div className="App" data-theme={theme}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Layout themeChange={updateTheme} theme={theme} pages={defaults.pages} editing={editing} setEditing={setEditing} error={layoutState.error} filterError={filterState.error} customFilters={filterState.words} updateFilters={updateFilters} />}>
            {defaults.pages.map((page) => (
              <Route key={page.id} path={page.path || undefined} index={!page.path || undefined}
                element={<WidgetPage page={page} pages={defaults.pages} layout={layoutState.widgets} editing={editing} updateLayout={updateLayout} filterWords={filterWords} />} />
            ))}
            <Route path="*" element={<NoPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <footer>
        <button className="btn btn-outline-secondary" onClick={() => updateTheme(theme)}>
          Change Theme
        </button>
      </footer>
    </div>
  );
}

export default App;
