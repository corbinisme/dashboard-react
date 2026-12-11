import { render, screen } from '@testing-library/react';
import Widget from '../../src/Widgets/Widget';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('fetches through the deployment proxy on a nested route', async () => {
  vi.stubEnv('BASE_URL', '/good/');
  window.history.pushState({}, '', '/good/educational/');
  const fetchMock = vi.fn().mockResolvedValue({
    json: async () => ({ items: [{ title: 'Test article', link: 'https://example.com' }] }),
  });
  vi.stubGlobal('fetch', fetchMock);

  render(<Widget id="autoevolution" />);

  await screen.findByText('Test article');
  expect(fetchMock).toHaveBeenCalledWith(
    '/good/util/proxy.php?url=https://api.rss2json.com/v1/api.json?rss_url=http://feeds.feedburner.com/autoevolution/jwcA'
  );
});
