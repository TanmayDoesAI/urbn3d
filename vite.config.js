import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import { CITIES, cityPage, homePage, isCity, siteMap } from './src/home/pages.js';

const DATA = 'public/data',
  ONLY_CITY = process.env.VITE_CITY, // then this city is the first page, instead of the map
  SITE = process.env.SITE?.replace(/\/$/, ''), // such as https://urbn3d.pages.dev: for search engines and shared links
  PORT = 5190;

const shortHash = (parts) => {
  const hash = createHash('sha256');
  for (const part of parts) hash.update(part);
  return hash.digest('hex').slice(0, 8);
};
const dataFiles = readdirSync(DATA, { recursive: true })
  .map((name) => name.replaceAll('\\', '/'))
  .filter((name) => !/(^|\/)\./.test(name) && statSync(join(DATA, name)).isFile())
  .sort();

// The data files keep their names. Their version goes behind the name, so browsers may keep them for good (see core/data.js)
const dataVersion = shortHash(dataFiles.flatMap((name) => [name, readFileSync(join(DATA, name))]));
process.env.VITE_DATA = dataVersion;

/** Writes sw.js with the list of what every page needs to open without network. The data of a city is kept once it was opened */
const offline = () => ({
  name: 'offline',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const isNeeded = (name) => /\.(js|css)$/.test(name) || /anek-(latin-latin|kannada-kannada)-wght/.test(name); // the font for Hindi is large
    const files = [
      './', // not index.html: some hosts redirect that, and a redirected page can't be kept
      ...Object.keys(bundle).filter(isNeeded),
      ...dataFiles.filter((name) => name.startsWith('india/')).map((name) => `data/${name}?v=${dataVersion}`),
    ];
    const worker = readFileSync('src/sw.js', 'utf8'),
      pages = Object.keys(bundle).filter((name) => name.endsWith('.html')),
      sources = pages.map((name) => bundle[name].source);
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source: worker
        .replace("['__FILES__']", JSON.stringify(files))
        .replace("['__CITIES__']", JSON.stringify(CITIES.map(({ id }) => id)))
        .replace('__VERSION__', shortHash([worker, ...sources, ...files]))
        .replace('__DATA__', dataVersion),
    });
  },
});

/**
 * What the start of a city needs is asked for by the page itself, and not only once the script runs: the timetable, then the 3D view and its
 * data. The addresses are those of core/data.js
 */
const FIRST = ['net.json', 'buses.json'],
  NEXT = ['base.json', 'street.json', 'airport.json', 'map.bin', 'roads.bin', 'far.bin', 'paths.bin', 'train.bin'];
const earlyLinks = (city, bundle) => {
  const link = (attributes) => `<link ${attributes} crossorigin>`,
    data = (name) => `rel="preload" as="fetch" href="./data/${city}/${name}?v=${dataVersion}"`,
    script = (part) => `./${Object.values(bundle).find(({ name, type }) => type == 'chunk' && name == part).fileName}`,
    isThere = (name) => dataFiles.includes(`${city}/${name}`);
  return [
    link(`rel="modulepreload" href="${script('main')}"`),
    ...FIRST.filter(isThere).map((name) => link(data(name))),
    link(`rel="modulepreload" href="${script('world')}" fetchpriority="low"`),
    ...NEXT.filter(isThere).map((name) => link(`${data(name)} fetchpriority="low"`)),
  ].join('\n    ');
};
/** index.html is the map, and city.html becomes a page for every city: mumbai.html, which most hosts show at /mumbai */
const pages = () => ({
  name: 'pages',
  enforce: 'post',
  configureServer({ middlewares }) {
    middlewares.use((request, _, next) => {
      const { pathname, search } = new URL(request.url, 'http://localhost');
      if (isCity(pathname.slice(1)) || (ONLY_CITY && pathname == '/')) request.url = `/city.html${search}`;
      next();
    });
  },
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path, originalUrl, server }) {
      if (path != '/city.html') return homePage(html, SITE);
      const asked = new URL(originalUrl ?? '/', 'http://localhost').pathname.slice(1);
      return server ? cityPage(html, isCity(asked) ? asked : (ONLY_CITY ?? CITIES[0].id), SITE) : html;
    },
  },
  generateBundle(_, bundle) {
    const { source } = bundle['city.html'];
    delete bundle['city.html'];
    const pageOf = (id, isFirst) =>
      cityPage(source, id, SITE, isFirst).replace('</head>', `  ${earlyLinks(id, bundle)}\n  </head>`);
    if (ONLY_CITY) bundle['index.html'].source = pageOf(ONLY_CITY, true);
    for (const { id } of CITIES) this.emitFile({ type: 'asset', fileName: `${id}.html`, source: pageOf(id) });
    if (!SITE) return;
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: siteMap(SITE) });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n` });
  },
});

export default defineConfig({
  base: './',
  server: { host: '127.0.0.1', port: PORT, strictPort: true },
  preview: { host: '127.0.0.1', port: PORT + 1, strictPort: true },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { home: 'index.html', city: 'city.html' } },
  },
  plugins: [pages(), offline()],
});
