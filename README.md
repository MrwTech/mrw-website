# M.R. Whitsett Inc. website concepts

Two animated website concepts for mrwhitsettinc.com. Each one is plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Live preview links (GitHub Pages)

- Start page: https://mrwtech.github.io/mrw-website/
- Orbit: https://mrwtech.github.io/mrw-website/orbit/
- Motion: https://mrwtech.github.io/mrw-website/motion/

Every push to `main` updates these within a minute or two. The real site at mrwhitsettinc.com is separate and unchanged.

## Folder layout

```
mrw-website/
  index.html          Picker page linking to both concepts
  assets/img/         Logos, the Orbit night hero photo and the cleaned terminal map (las-terminal-map.png)
  assets/layers/      Motion scenery layers: the Strip (day, dusk, night) and the concourse
  assets/photos/      Food photos for each brand (used by Motion's concourse and Orbit's baggage belt)
  motion/             Motion: layered scroll (Strip day to night, mission and story, concourse of brands, Find us map, careers)
  orbit/              Orbit: night photo hero with brands orbiting the W, departures board, mission, baggage belt with food
  old-orbit/          Old orbit concept with the terminal map (not linked from the start page)
  tools/              generate-image.mjs, a one-off image helper (see below)
  .env.example        Template for the image helper's settings
    index.html        Page markup (inside each concept folder)
    css/styles.css    All styles, colors at the top in :root
    js/main.js        Store, brand and job lists plus the animations
```

The Motion folder started from the `mrw_website_v2` repository. Changes are now made here; `mrw_website_v2` is an older copy.

## Open it in VS Code

1. Unzip, then in VS Code choose File > Open Folder and pick `mrw-website`.
2. Install the "Live Server" extension (by Ritwick Dey).
3. Right-click `index.html` and choose "Open with Live Server". The page reloads every time you save.

You can also double-click any `index.html` to open it in a browser. Fonts load from Google Fonts, so be online.

## Editing common things

- **Colors:** the top of each `css/styles.css` (`--bg` eggshell, `--red` Whitsett red).
- **Stores, gates, brands and jobs:** the lists at the top of each `js/main.js` (`stores`, `brands`, `jobs`).
- **Apply / contact link:** search for `form.jotform.com` in `main.js` and `index.html`.
- **Logos:** replace files in `assets/img/` and keep the same file names.
- **Takeoff hero background:** the night photo is `assets/img/hero-night.jpg`, set in the `.hero` rule in `orbit/css/styles.css`. `hero-source.jpg` is the original daytime photo it was made from.

## What is on each site

- **Both:** the handbook mission statement as a large quote ("Consistently providing the traveling customer with impeccable service."), story and stats, jobs that link to the JotForm.
- **Motion:** scenery is painted on canvases by `motion/js/main.js` (one per scene) instead of stacked image layers, so layers never pop while scrolling. Planes cross the hero sky and take off in the closing scene. Find us shows the terminal map with gate pins and a live "Open now" badge (4 a.m. to midnight, Las Vegas time).
- **Orbit:** the red W circle sits in front of logos passing behind it. Each baggage-belt card shows the brand's food.

## Browser caching

GitHub Pages lets browsers keep files for about 10 minutes. Each concept's `index.html` loads its CSS and JS with a version tag (for example `styles.css?v=orbit-1228d`). When you change a concept's CSS or JS, change its tag too, in that `index.html` and in the start page link. Otherwise people may see old styles mixed with new markup. Press Ctrl+Shift+R to force a fresh copy.

## Publishing

To go live, upload the contents of one concept folder plus the `assets` folder to your web host. If you upload a concept to the site root, change the image paths from `../assets/img/` to `assets/img/` (find and replace in that concept's `index.html` and `js/main.js`).

Every animation turns off for visitors whose device is set to reduce motion.

## Generating images (optional)

`tools/generate-image.mjs` makes or edits one image with Google AI Studio (Gemini). It was used to turn the daytime airport photo into the night hero. You only need it to make new images; the site itself does not.

1. Copy `.env.example` to `.env` and fill in `GOOGLE_AI_STUDIO_API_KEY`. `GOOGLE_AI_STUDIO_MODEL` is already set. `.env` is ignored by git, so the key is never committed. Never paste the key into code or chat.
2. Needs Node 18 or newer. Run, for example:

```
node tools/generate-image.mjs --prompt "Same scene at night, bright vivid lights" --image assets/img/hero-source.jpg --out assets/img/hero-night
```

`--image` is optional and edits that photo instead of making a new one. `--out` is given without an extension; it is added from the response.

Use AI for scenery only (sky, skyline, terminal, planes). Do not generate or alter photos of Popeyes, Port of Subs or other franchise food and products; use photos supplied by the brands.
