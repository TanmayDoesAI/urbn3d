/* The city that is shown: a folder in cities/. The address says which one: /mumbai, or mumbai.html on a simple host */

const files = import.meta.glob('../../cities/*/index.js'),
  folderOf = (path) => path.split('/').at(-2),
  names = import.meta.glob('../../cities/*/city.json', { eager: true, import: 'name' }),
  byName = Object.fromEntries(Object.entries(files).map(([path, load]) => [folderOf(path), load]));

export const CITY_NAMES = Object.keys(byName);
/** What each city is called: { en, hi, … } */
export const CITY_TITLES = Object.fromEntries(Object.entries(names).map(([path, name]) => [folderOf(path), name]));
const ONLY_CITY = import.meta.env.VITE_CITY, // on a site for one city, which has no map of India
  FIRST_CITY = ONLY_CITY || 'bangalore';

const asked = [
    location.pathname
      .split('/')
      .at(-1)
      .replace(/\.html$/, ''),
    new URLSearchParams(location.search).get('city'),
  ],
  id = asked.find((name) => CITY_NAMES.includes(name)) ?? FIRST_CITY;

/** Everything that belongs to one city: see cities/README.md */
export const CITY = { id, ...(await byName[id]()).default };

/** Metres east and south of the middle of the city */
export const toMetres = (lat, lon) => ({ x: (lon - CITY.lon) * CITY.metresPerLon, z: (CITY.lat - lat) * CITY.metresPerLat });

/** The address of another city, in the same language */
export const addressOf = (city) => {
  const url = new URL(`./${city}`, location.href),
    lang = new URLSearchParams(location.search).get('lang');
  if (lang) url.searchParams.set('lang', lang);
  return url.href;
};
/** The map with all cities */
export const HOME = ONLY_CITY ? null : new URL('./', location.href).href;
