# M.R. Whitsett Inc. website concepts

Two animated website concepts for mrwhitsettinc.com. Each one is plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Folder layout

```
mrw-website/
  index.html          Picker page linking to both concepts
  assets/img/         Logos shared by both concepts, plus the Takeoff night hero photo
  motion/             Motion: layered parallax scroll site (from the mrw_website_v2 repo)
  orbit/              Orbit: night photo hero with brands orbiting the W, flipping board
  old-orbit/          Old orbit concept with the terminal map (not linked from the start page)
  tools/              generate-image.mjs, a one-off image helper (see below)
  .env.example        Template for the image helper's settings
    index.html        Page markup (inside each concept folder)
    css/styles.css    All styles, colors at the top in :root
    js/main.js        Store, brand and job lists plus the animations
```

A third concept, a layered parallax scroll, now lives in its own repository, `mrw_website_v2`.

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
