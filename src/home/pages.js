/* The first page with the map of India, and a page of its own for every city. Only for the build and the local site: see vite.config.js */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { FAMOUS } from './famous.js';

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/** [{ id, name: { en, hi, … }, lat, lon, isIndian, stations: how many the metro has }], from north to south */
export const CITIES = readdirSync('cities')
  .filter((id) => existsSync(`cities/${id}/city.json`))
  .map((id) => {
    const { name, lat, lon, country = 'IN' } = readJson(`cities/${id}/city.json`),
      net = readJson(`public/data/${id}/net.json`);
    return { id, name, lat, lon, isIndian: country == 'IN', stations: net.st?.length ?? 0 };
  })
  .sort((a, b) => b.isIndian - a.isIndian || b.lat - a.lat);
export const isCity = (id) => CITIES.some((city) => city.id == id);

const safe = (text) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt()};`),
  // a text in English that home.js can change to Hindi
  text = (tag, { en, hi }, attributes = '') => `<${tag}${attributes}${hi ? ` data-hi="${safe(hi)}"` : ''}>${safe(en)}</${tag}>`;

/** For search engines, and for a link that somebody shares. site: where it is online, or nothing */
const headOf = ({ title, text, path, picture, site }) =>
  [
    `<title>${safe(title)}</title>`,
    `<meta name="description" content="${safe(text)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="urbn3d" />`,
    `<meta property="og:title" content="${safe(title)}" />`,
    `<meta property="og:description" content="${safe(text)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(site ? [`<link rel="canonical" href="${site}/${path}" />`, `<meta property="og:url" content="${site}/${path}" />`] : []),
    ...(site && existsSync(`public/share/${picture}.jpg`)
      ? [`<meta property="og:image" content="${site}/share/${picture}.jpg" />`]
      : []),
  ].join('\n    ');
const withHead = (html, head) => html.replace(/<!-- title and description[^>]*-->/, () => head);

// the script of the city itself, where that is not the one of Hindi
const inScript = ({ name }) =>
  Object.entries(name).find(([lang]) => lang != 'en' && lang != 'hi') ?? (name.hi && ['hi', name.hi]);
const pinsHtml = () =>
  CITIES.filter(({ isIndian }) => isIndian)
    .map(
      ({ id, name, lat, lon }) =>
        `<a class="pin ${FAMOUS[id]?.label ?? 'below'}" data-city="${id}" data-place="${lat},${lon}" href="./${id}" tabindex="-1">${text('b', name)}</a>`,
    )
    .join('\n      ');
const cityHtml = (city) => {
  const { id, name, stations } = city,
    [lang, local] = inScript(city) ?? [],
    famous = FAMOUS[id]?.name;
  return `<article data-about="${id}" inert>
        ${local ? `<p class="script" lang="${lang}">${safe(local)}</p>` : ''}
        ${text('h2', name)}
        <p class="facts">${famous ? text('span', famous) : ''}${stations ? text('span', { en: `${stations} metro stations`, hi: `${stations} मेट्रो स्टेशन` }) : ''}</p>
        <a class="open" data-city="${id}" href="./${id}">${text('span', { en: `Open ${name.en}`, hi: `${name.hi ?? name.en} खोलें` })}</a>
      </article>`;
};
const railHtml = () =>
  CITIES.map((city) => `<a data-city="${city.id}" href="./${city.id}">${text('span', city.name)}</a>`).join('\n      ');

export const homePage = (html, site) =>
  withHead(
    html,
    headOf({
      title: 'urbn3d: Indian cities in 3D',
      text: `Fly, walk and ride the metro through ${CITIES.filter(({ isIndian }) => isIndian).length} Indian cities in 3D, in your browser. Built from open map data.`,
      ...{ path: '', picture: 'home', site },
    }),
  )
    .replace('<!-- pins -->', pinsHtml)
    .replace('<!-- cities -->', () =>
      CITIES.filter(({ isIndian }) => isIndian)
        .map(cityHtml)
        .join('\n      '),
    )
    .replace('<!-- rail -->', railHtml);
/** isFirst: it is the first page itself, on a site for one city */
export const cityPage = (html, id, site, isFirst = false) => {
  const { name } = CITIES.find((city) => city.id == id);
  return withHead(
    html,
    headOf({
      title: `${name.en} in 3D`,
      text: `Fly, walk and drive through ${name.en} in 3D: real streets, landmarks and traffic, day and night, in your browser.`,
      ...{ path: isFirst ? '' : id, picture: id, site },
    }),
  );
};
export const siteMap = (site) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...CITIES.map(({ id }) => id)].map((path) => `  <url><loc>${site}/${path}</loc></url>`).join('\n')}\n</urlset>\n`;
