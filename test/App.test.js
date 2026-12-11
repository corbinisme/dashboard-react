import { render, screen } from '@testing-library/react';
import App from '../src/App';

afterEach(() => {
  vi.unstubAllEnvs();
});

test('renders the not-found page and navigation', () => {
  window.history.pushState({}, '', '/missing');
  render(<App />);
  expect(screen.getByText('Oops')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Educational' })).toBeInTheDocument();
});

test('uses the deployment base for routing, links, and the logo', () => {
  vi.stubEnv('BASE_URL', '/good/');
  window.history.pushState({}, '', '/good/missing/');
  render(<App />);

  expect(screen.getByText('Oops')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Good News' })).toHaveAttribute('href', '/good/');
  expect(screen.getByRole('link', { name: 'Educational' })).toHaveAttribute('href', '/good/educational');
  expect(screen.getByRole('link', { name: /Corbin/ }).querySelector('img')).toHaveAttribute('src', '/good/img/goat2.png');
});
