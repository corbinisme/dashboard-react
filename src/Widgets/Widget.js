import { useEffect, useMemo, useState } from 'react';
import widgets from '../data/widgets.json';
import { compileFilterRules, DEFAULT_FILTER_WORDS, matchesFilter } from '../data/filterRules';
import SwiperComponent from './Swiper';

function requestUrl(url, endpoint) {
    return endpoint ? `${import.meta.env.BASE_URL}util/${endpoint}.php?url=${url}` : url;
}

async function fetchResponse(url) {
    const response = await fetch(url);
    if (response.ok === false) {
        throw new Error(`Request failed (${response.status}): ${url}`);
    }
    return response;
}

async function loadItems(config, category, loadFeaturedImages) {
    const { source } = config;
    const url = source.url.replace('{category}', encodeURIComponent(category || ''));
    const response = await fetchResponse(requestUrl(url, source.endpoint));

    if (source.format === 'atom') {
        const xml = new DOMParser().parseFromString(await response.text(), 'text/xml');
        if (xml.querySelector('parsererror')) throw new Error('Invalid Atom response');
        return [{
            title: xml.getElementsByTagName('title')[0]?.textContent || 'No Title',
            link: xml.getElementsByTagName('link')[0]?.getAttribute('href') || '#',
            description: xml.getElementsByTagName('content')[0]?.textContent || ''
        }];
    }

    const data = await response.json();
    const items = source.format === 'rss' ? data.items : source.format === 'data' ? data.data : data;
    if (!Array.isArray(items)) throw new Error(`Invalid ${source.format} response`);
    if (config.display === 'list') return items;

    const fields = source.fields || {};
    return Promise.all(items.map(async (item) => {
        const link = fields.link ? item[fields.link] : item.link || item.url;
        let image = fields.image ? item[fields.image] : item.enclosure?.link || item.thumbnail || item.imageUrl;
        if (loadFeaturedImages && source.imageSource === 'description') {
            const html = new DOMParser().parseFromString(item.description || '', 'text/html');
            image = html.querySelector('img')?.getAttribute('src');
        }
        if (loadFeaturedImages && source.imageSource === 'article' && link) {
            try {
                const article = await fetchResponse(requestUrl(link, 'proxy'));
                const html = new DOMParser().parseFromString(await article.text(), 'text/html');
                image = html.querySelector('meta[property="og:image"]')?.getAttribute('content') || image;
            } catch (error) {
                console.error(`Error fetching featured image for ${link}:`, error);
            }
        }
        return {
            title: source.decodeTitle ? item.title.replace(/#039;/g, "'") : item[fields.title || 'title'],
            link,
            enclosure: { link: image },
            filterDescription: item.description,
            description: source.hideDescription ? '' : item.description
        };
    }));
}

export default function Widget({ id, slidesper, showFeaturedImages, filterWords = DEFAULT_FILTER_WORDS }) {
    const config = widgets[id];
    if (!config) throw new Error(`Unknown widget: ${id}`);
    return <ConfiguredWidget key={id} config={config} slidesper={slidesper} showFeaturedImages={showFeaturedImages ?? config.showFeaturedImages ?? true} filterWords={filterWords} />;
}

function ConfiguredWidget({ config, slidesper, showFeaturedImages, filterWords }) {
    const [category, setCategory] = useState(config.defaultCategory);
    const [items, setItems] = useState();
    const [error, setError] = useState(false);
    const rules = useMemo(() => compileFilterRules(filterWords), [filterWords]);
    const loadFeaturedImages = showFeaturedImages &&
        (config.source.imageSource === 'article' || config.source.imageSource === 'description');

    useEffect(() => {
        let active = true;
        setItems(undefined);
        setError(false);
        loadItems(config, category, loadFeaturedImages).then((result) => {
            if (active) setItems(result);
        }).catch((err) => {
            if (active) {
                console.error(`Error loading ${config.title}:`, err);
                setError(true);
            }
        });
        return () => { active = false; };
    }, [config, category, loadFeaturedImages]);

    const visibleItems = items?.filter((item) => !matchesFilter(item, rules)).slice(0, config.source.limit);
    const className = config.className === undefined ? 'widget_good' : config.className;
    if (config.display === 'verse') {
        return (
            <div className={`card portlet ${className}`}>
                {error && <div role="alert">Unable to load {config.title}.</div>}
                {visibleItems?.map((item, index) => (
                    <div key={index} className="wrapper p-3">
                        <h4><a href={item.link} target="_blank" rel="noreferrer">{item.title}</a></h4>
                        <div dangerouslySetInnerHTML={{ __html: item.description }} />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className={`portlet card ${className}`}>
            <header className="card-header">
                {config.categories ? (
                    <div className="row">
                        <div className="col"><h2>{config.title}</h2></div>
                        <div className="col d-flex justify-content-end">
                            <select aria-label={`${config.title} category`} className="form-select w-auto" value={category} onChange={(event) => setCategory(event.target.value)}>
                                {config.categories.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                            </select>
                        </div>
                    </div>
                ) : <h2>{config.title}</h2>}
            </header>
            <div className="card-body">
                {error && <div role="alert">Unable to load {config.title}.</div>}
                {config.display === 'list' ? (
                    <ul>{visibleItems?.map((item, index) => (
                        <li key={index} className="happything"><div className="col-12">
                            {item.term && <strong>{item.term}<br /></strong>}
                            <p>{item.thing}</p>
                        </div></li>
                    ))}</ul>
                ) : <SwiperComponent data={visibleItems} slidesper={slidesper} showFeaturedImages={showFeaturedImages} />}
            </div>
        </div>
    );
}
