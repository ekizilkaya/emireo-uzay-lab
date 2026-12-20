// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { STORAGE_BACKUP_KEY, STORAGE_KEY } from '../data/config';
import { WORKSHOPS } from '../data/workshops';
import { createSave } from '../domain/progress';

/** jsdom'da olmayan tarayıcı API'leri */
beforeAll(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null) as never;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = '';
  vi.resetModules();
});

async function open(hash: string, toursSeen: string[] = WORKSHOPS.map((w) => w.id)) {
  const save = { ...createSave('Emir'), tutorial: 'done' as const, toursSeen };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  window.location.hash = hash;
  const { App } = await import('./App');
  render(<App />);
}
const goTo = (hash: string) =>
  act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

describe('uygulama duman testi', () => {
  it('ilk açılışta tanıtım gelir ve ad hazırdır', async () => {
    const { App } = await import('./App');
    render(<App />);
    expect(screen.getByDisplayValue('Emir')).toBeTruthy();
  });

  it('defterde yirmi dünya görünür', async () => {
    await open('#/defter');
    expect(await screen.findByText('Satürn', undefined, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByText('Plüton')).toBeTruthy();
  });

  it('oyun salonunda beş oyun var; bilgi kartı cevaplanır', async () => {
    await open('#/oyunlar');
    expect(await screen.findByText('Gezegen Treni', undefined, { timeout: 5000 })).toBeTruthy();
    await goTo('#/oyunlar/bilgi');
    fireEvent.click(await screen.findByText(/🤥 Uydurma/));
    expect(await screen.findByText(/Sıradaki kart/)).toBeTruthy();
  });

  it('çok adımlı turdan sonra daha kısa turlu odaya geçince çökmez', async () => {
    await open('#/gokyuzu', []);
    fireEvent.click(await screen.findByText('İleri'));
    fireEvent.click(await screen.findByText('Tamam'));
    await goTo('#/defter');
    expect(await screen.findByText(/Bulduğun her şey burada: dünyalar/)).toBeTruthy();
  });

  it('bozuk kayıtta çökmez, yedekler ve temiz başlar', async () => {
    localStorage.setItem(STORAGE_KEY, '{bozuk json');
    const { App } = await import('./App');
    render(<App />);
    expect(screen.getByDisplayValue('Emir')).toBeTruthy();
    expect(localStorage.getItem(STORAGE_BACKUP_KEY)).toBe('{bozuk json');
  });
});
