# mirix.tv

The website of [Mirix Together](https://github.com/Mirix-Software/mirix-together), a watch party extension for Chrome and Firefox, and of [Mirix Cleaner](https://github.com/Mirix-Software/mirix-cleaner), a free Mac cleaner. See it at [mirix.tv](https://mirix.tv).

```bash
node build.js   # makes dist/, needs nothing but Node.js 20 or newer
```

| Where | What |
| --- | --- |
| `texts/` | all words of the site in Russian and English |
| `build.js` | pages, the sitemap and what search engines read |
| `src/style.css` | the look, it goes right into the pages |
| `src/shapes.js` | faces, lamps and snow caps of the Mirix marks |
| `src/winter.js` | the New Year look from December 15 to January 14: snow, a garland and snowballs that fly where you click |
| `src/snow.js` | the snow of [Phencord](https://phencord.com): it falls, lies on the tiles, is swept by the mouse and grows again |
| `static/` | pictures, icons and the Nunito font under its [open license](static/fonts/OFL.txt) |

A push to `main` publishes the site. It is also rebuilt every morning, so the download button leads to the latest release of Mirix Cleaner.
