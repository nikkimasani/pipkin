# Pipkin
Live at [pipkin-gray.vercel.app](https://pipkin-gray.vercel.app) and [pipkin-cloudflare.nikkimasani.workers.dev](https://pipkin-cloudflare.nikkimasani.workers.dev).

Learn Python in short daily lessons, with real code running in the browser. Static files, no build step.
- `public/js/course.js` lessons and projects · `public/js/app.js` screens and progress · `public/js/python.js` runs Python (Skulpt) · `public/js/pixels.js` original pixel art
- `public/js/extra.js` walkthroughs and challenges · `public/js/traces.js` generated walkthrough steps · `public/js/world.js` town puzzles and rules · `public/js/farm.js` the Week 2 farm · `public/js/art.js` maps, buildings and Pip's animation frames · `public/js/scene.js` the side-on adventure picture · `public/js/town.js` map drawing and sound · `public/js/later.js` weeks 3 and 4, rematches and the daily puzzle · `public/js/more.js` cards, listen mode, story and puzzle maker · `public/js/play.js` town, boss and room

## Hosting
No build step, no server, no paid services. `vercel.json` and `wrangler.toml` both serve the `public` folder, and both repos hold the same files.
When files change, raise the number in `CACHE` at the top of `public/sw.js`.

Python runs in the browser with [Skulpt](https://skulpt.org).
