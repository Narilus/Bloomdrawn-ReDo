// The banner screens' painted backdrops (M6.11; owner, 29 Nov): one per Domain, chosen by the
// Focus's Domain, on both banners. `npm run art -- pick <raw.png> --banner <domain>` stores them.
// Without one the screen keeps its drawn glow. Dev builds take `?bannerbg=<url>` to try an option.

const FILES = import.meta.glob<string>('../assets/banners/*.webp', { eager: true, query: '?url', import: 'default' });
const URLS = new Map(Object.entries(FILES).map(([path, url]) => [/([^/]+)\.webp$/.exec(path)?.[1] ?? '', url]));
const params = () => (import.meta.env.DEV && typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams());

/** The backdrop for a Focus of this Domain, if there is one. */
export function bannerArt(domain: string | undefined): string | undefined {
  return params().get('bannerbg') ?? (domain ? URLS.get(domain) : undefined);
}
