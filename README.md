# M.R. Whitsett Inc. website concepts

Two animated website concepts for mrwhitsettinc.com. Each one is plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Folder layout

```
mrw-website/
  index.html          Picker page linking to both concepts
  assets/img/         Logos shared by both concepts
  motion/             Concept 1: takeoff, flipping board, baggage belt
  orbit/              Concept 2: brands orbit the W, terminal map
    index.html        Page markup
    css/styles.css    All styles, colors at the top in :root
    js/main.js        Store, brand and job lists plus the animations
```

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

## Publishing

To go live, upload the contents of one concept folder plus the `assets` folder to your web host. If you upload a concept to the site root, change the image paths from `../assets/img/` to `assets/img/` (find and replace in that concept's `index.html` and `js/main.js`).

Every animation turns off for visitors whose device is set to reduce motion.
