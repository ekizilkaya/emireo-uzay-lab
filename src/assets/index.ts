/** Dokular (3B küreler) ve küçük küre resimleri */
const texUrls = import.meta.glob('./tex/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const ballUrls = import.meta.glob('./kure/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const texUrl = (name: string): string => texUrls[`./tex/${name}.webp`] ?? '';
/** Dünya kimliğine göre hazır küre resmi (ör. "mars"); "ayyuzu" = Ay'ın gölgesiz ön yüzü */
export const ballUrl = (name: string): string => ballUrls[`./kure/${name}.webp`] ?? '';
