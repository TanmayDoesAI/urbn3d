# Contributing

Thank you for wanting to help. Small fixes are as welcome as whole cities.

## Start

You need [Node.js](https://nodejs.org) 22 or newer.

1. Fork the repository on GitHub, then:

   ```bash
   git clone --branch qa https://github.com/YOUR-NAME/urbn3d.git
   cd urbn3d
   npm install
   npm run dev
   ```

2. Open http://127.0.0.1:5190, and click a city, or go there directly: http://127.0.0.1:5190/mumbai.
3. Make a branch from `qa` and change what you like.
4. Run `npm run check`: formatting, lint, tests and build. `CITY=mumbai npm test` tests another city.
5. Open a pull request **to `qa`**, not to `main`. `main` only gets what was looked at there.

The checks on GitHub start after a maintainer has approved them, so they may wait a while.

## Good first things

- A landmark that is missing, or one that looks wrong
- A wrong name, train time or fare, with a link to where the right one is from
- Hindi, Kannada or Marathi that no one would say
- Anything labelled [good first issue](https://github.com/prabhat-gp/urbn3d/labels/good%20first%20issue)

For something large, open an issue first, so nobody does the work twice.

## A new city

`npm run city -- Pune` builds a plain one from open map data. What makes it that city is in [cities/README.md](cities/README.md): colours, landmarks, buses, signs and the tour. In the pull request, say where the times and fares are from.

You may also keep a city in your own fork and show it in [Discussions](https://github.com/prabhat-gp/urbn3d/discussions).

## Rules

- **Pictures before and after** for everything that can be seen. Same city, same place, same light.
- **It has to stay light.** It should run on an old laptop and on a phone. Say so if you could not try it on a real graphics chip.
- **No logos and no brand names** on models. Draw after photos and open maps; do not copy models or textures of others.
- **Only open data**, with its source in [DATA-LICENCES.md](DATA-LICENCES.md). Nothing from Google Maps.
- **Nothing made up.** No invented times, fares, heights or years. If a number is approximate, the app has to say so.
- **Commit `public/data/` only when the data itself changed.** A city is 8 to 25 MB, and git keeps every version.
- AI tools are fine. Look at the result yourself before you send it.

By sending a pull request you agree that your code is under the [MIT licence](LICENSE).

## Security

Please do not open an issue for a security problem: see [SECURITY.md](SECURITY.md).
