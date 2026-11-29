// Title screen art (M6.11; owner, 29 Nov): one painted backdrop behind the main menu
// (`backdrop.webp`) and a painted flourish under the game's name (`flourish.png`). Without them the
// menu keeps its drawn gradient and plain lettering. Dev builds take `?backdrop=<url>&flourish=<url>`
// so `npm run art -- titles` can show options in place.

const FILES = import.meta.glob<string>('../assets/title/*.{webp,png}', { eager: true, query: '?url', import: 'default' });
const URLS = new Map(Object.entries(FILES).map(([path, url]) => [/([^/]+)\.(webp|png)$/.exec(path)?.[1] ?? '', url]));

const params = () => (import.meta.env.DEV && typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams());

export interface TitleArt {
  backdrop: string | undefined;
  flourish: string | undefined;
}

/** The title screen's art, or a dev option given in the address. */
export function titleArt(): TitleArt {
  const given = params();
  return { backdrop: given.get('backdrop') ?? URLS.get('backdrop'), flourish: given.get('flourish') ?? URLS.get('flourish') };
}
