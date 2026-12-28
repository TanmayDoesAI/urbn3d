import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CITY } from '../src/core/city.js';
import { addNames, addStations, placeName, setLang, stationName } from '../src/i18n/index.js';
import { city, planner, readJson } from './helpers.js';

const build = JSON.parse(readFileSync(new URL(`../cities/${city}/build.json`, import.meta.url))),
  onlyHindi = !(city != 'bangalore' && CITY.languages.some(([lang]) => lang == 'hi')) && 'has its own list, or no Hindi',
  names = new Map(readJson('names.json').map(([name, , hindi]) => [name.toLowerCase(), hindi]));

test('hi: every well-known place has a name', { skip: onlyHindi }, async () => {
  globalThis.document ??= { documentElement: {} }; // setLang writes the language there
  addStations(planner.stations);
  await setLang('hi');
  const isStation = (name) => planner.stations.some((station) => station.name.toLowerCase() == name.toLowerCase());
  assert.deepEqual(
    build.places
      .map(([name]) => name)
      .filter((name) => placeName(name) == name && !names.get(name.toLowerCase()) && !isStation(name)),
    [],
  );
});

for (const [lang] of CITY.languages.filter(([lang]) => city != 'bangalore' && !['en', 'hi'].includes(lang)))
  test(`${lang}: every well-known place, sight and station has a name`, async () => {
    globalThis.document ??= { documentElement: {} };
    addStations(planner.stations);
    addNames(readJson('names.json'));
    await setLang(lang);
    const isLatin = (text) => /[a-z]{3}/i.test(text);
    assert.deepEqual(build.places.map(([name]) => placeName(name)).filter(isLatin), []);
    assert.deepEqual(planner.stations.map(stationName).filter(isLatin), []);
    assert.deepEqual(
      CITY.sights.filter(({ name, note }) => !name[lang] || !note[lang]).map(({ name }) => name.en),
      [],
    );
    await setLang('en');
  });
