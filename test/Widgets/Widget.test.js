import { act, fireEvent, render, screen } from '@testing-library/react';
import Widget from '../../src/Widgets/Widget';
import widgets from '../../src/data/widgets.json';

afterEach(() => {
    widgets.boredPanda.showFeaturedImages = true;
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
});

test('switches categories and ignores a late response from the previous category', async () => {
    let resolveFirst;
    const first = new Promise((resolve) => { resolveFirst = resolve; });
    const fetchMock = vi.fn()
        .mockReturnValueOnce(first)
        .mockResolvedValueOnce({ json: async () => ({ data: [{ name: 'Music video', siteUrl: 'https://example.com/music', mediaPreviewUrl: 'https://example.com/music.jpg' }] }) });
    vi.stubGlobal('fetch', fetchMock);
    render(<Widget id="godTube" />);

    fireEvent.change(screen.getByRole('combobox', { name: 'GodTube category' }), { target: { value: 'music-videos' } });
    expect(await screen.findByText('Music video')).toBeInTheDocument();
    expect(fetchMock.mock.calls[1][0]).toContain('categoryUrl=music-videos');

    await act(async () => {
        resolveFirst({ json: async () => ({ data: [{ name: 'Old video', siteUrl: 'https://example.com/old' }] }) });
        await first;
    });
    expect(screen.queryByText('Old video')).not.toBeInTheDocument();
});

test('scrapes article images and retains the RSS article link', async () => {
    vi.stubEnv('BASE_URL', '/good/');
    const fetchMock = vi.fn()
        .mockResolvedValueOnce({ json: async () => ({ items: [{ title: 'Panda', link: 'https://example.com/panda' }] }) })
        .mockResolvedValueOnce({ text: async () => '<meta content="https://example.com/panda.jpg" property="og:image">' });
    vi.stubGlobal('fetch', fetchMock);
    render(<Widget id="boredPanda" />);

    const title = await screen.findByText('Panda');
    expect(title.closest('a')).toHaveAttribute('href', 'https://example.com/panda');
    expect(document.querySelector('img')).toHaveAttribute('src', 'https://example.com/panda.jpg');
    expect(fetchMock).toHaveBeenLastCalledWith('/good/util/proxy.php?url=https://example.com/panda');
});

test('disabling featured images also skips article image requests', async () => {
    widgets.boredPanda.showFeaturedImages = false;
    const fetchMock = vi.fn().mockResolvedValue({ json: async () => ({ items: [{ title: 'Panda', link: 'https://example.com/panda' }] }) });
    vi.stubGlobal('fetch', fetchMock);
    render(<Widget id="boredPanda" />);

    await screen.findByText('Panda');
    expect(document.querySelector('img')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('changing the image override loads scraped images when enabled and hides them when disabled', async () => {
    const fetchMock = vi.fn((url) => Promise.resolve(url.includes('rss2json')
        ? { json: async () => ({ items: [{ title: 'Panda', link: 'https://example.com/panda' }] }) }
        : { text: async () => '<meta property="og:image" content="https://example.com/panda.jpg">' }));
    vi.stubGlobal('fetch', fetchMock);
    const { rerender } = render(<Widget id="boredPanda" showFeaturedImages={false} />);
    await screen.findByText('Panda');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(document.querySelector('img')).not.toBeInTheDocument();

    rerender(<Widget id="boredPanda" showFeaturedImages />);
    await screen.findByText('Panda');
    expect(document.querySelector('img')).toHaveAttribute('src', 'https://example.com/panda.jpg');
    expect(fetchMock).toHaveBeenCalledTimes(3);

    rerender(<Widget id="boredPanda" showFeaturedImages={false} />);
    await screen.findByText('Panda');
    expect(document.querySelector('img')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(4);
});

test('renders Atom verses and list responses in their respective layouts', async () => {
    const fetchMock = vi.fn()
        .mockResolvedValueOnce({ text: async () => '<feed><title>Verse</title><link href="https://example.com/verse"/><entry><content type="html">&lt;b&gt;Text&lt;/b&gt;</content></entry></feed>' })
        .mockResolvedValueOnce({ json: async () => [{ term: 'Joy', thing: 'Sunshine' }] });
    vi.stubGlobal('fetch', fetchMock);
    render(<><Widget id="bibleVOD" /><Widget id="thingsToBeHappyAbout" /></>);

    expect(await screen.findByText('Verse')).toHaveAttribute('href', 'https://example.com/verse');
    expect(await screen.findByText('Text')).toBeInTheDocument();
    expect(await screen.findByText('Joy')).toBeInTheDocument();
    expect(screen.getByText('Sunshine')).toBeInTheDocument();
});

test('maps and limits loadRSS items, extracting images from descriptions', async () => {
    vi.stubEnv('BASE_URL', '/good/');
    const items = Array.from({ length: 7 }, (_, index) => ({
        title: `Article ${index}`,
        guid: `https://example.com/${index}`,
        description: `<img src="https://example.com/${index}.jpg">Hidden description`
    }));
    const fetchMock = vi.fn().mockResolvedValue({ json: async () => items });
    vi.stubGlobal('fetch', fetchMock);
    render(<Widget id="sunnySkyz" />);

    expect((await screen.findByText('Article 0')).closest('a')).toHaveAttribute('href', 'https://example.com/0');
    expect(screen.queryByText('Article 6')).not.toBeInTheDocument();
    expect(screen.queryByText('Hidden description')).not.toBeInTheDocument();
    expect(document.querySelector('img')).toHaveAttribute('src', 'https://example.com/0.jpg');
    expect(fetchMock).toHaveBeenCalledWith('/good/util/loadRSS.php?url=https://feeds.feedburner.com/SunnySkyz');
});

test('filters titles and descriptions, including hidden descriptions, before applying the item limit', async () => {
    const items = [
        { title: 'Christmas news', guid: 'https://example.com/0', description: 'safe' },
        { title: 'Transport news', guid: 'https://example.com/1', description: '<p>safe</p><p>HOROSCOPE!</p>' },
        ...Array.from({ length: 7 }, (_, index) => ({
            title: `Clean ${index}`, guid: `https://example.com/clean${index}`, description: 'safe'
        }))
    ];
    const fetchMock = vi.fn().mockResolvedValue({ json: async () => items });
    vi.stubGlobal('fetch', fetchMock);
    const { rerender } = render(<Widget id="sunnySkyz" />);
    expect(await screen.findByText('Clean 5')).toBeInTheDocument();
    expect(screen.queryByText('Clean 6')).not.toBeInTheDocument();
    expect(screen.queryByText('Christmas news')).not.toBeInTheDocument();
    expect(screen.queryByText('Transport news')).not.toBeInTheDocument();

    rerender(<Widget id="sunnySkyz" filterWords={['clean']} />);
    expect(screen.getByText('Christmas news')).toBeInTheDocument();
    expect(screen.getByText('Transport news')).toBeInTheDocument();
    expect(screen.queryByText('Clean 0')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('filters list items and Atom content as well as carousel posts', async () => {
    vi.stubGlobal('fetch', vi.fn()
        .mockResolvedValueOnce({ text: async () => '<feed><title>Verse</title><link href="https://example.com"/><content>Christmas</content></feed>' })
        .mockResolvedValueOnce({ json: async () => [{ term: 'Joy', thing: 'LGBTQ' }, { term: 'Transport', thing: 'Safe' }] }));
    render(<><Widget id="bibleVOD" /><Widget id="thingsToBeHappyAbout" /></>);
    expect(await screen.findByText('Safe')).toBeInTheDocument();
    expect(screen.queryByText('Verse')).not.toBeInTheDocument();
    expect(screen.queryByText('Joy')).not.toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
});

test('reports invalid source responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({}) }));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<Widget id="good" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load Good widget.');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
});
