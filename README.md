# d1d2dopamine.is-a.dev

[Open the live portfolio](https://d1d2dopamine.is-a.dev/) · [Русская версия](https://d1d2dopamine.is-a.dev/ru.html)

A small bilingual portfolio for my apps, tools and research. GitHub Pages serves the files directly. The site has no front-end framework, external font requests or analytics.

## Run locally

Open `index.html` or `ru.html` directly for a quick look. To check navigation and offline behavior over HTTP, run this from the repository root:

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

Then open `http://localhost:8000/` or `http://localhost:8000/ru.html`. Press Ctrl+C to stop the server. No installation or build is needed for preview.

## Make a change

Edit [index.html](index.html) and [ru.html](ru.html) (along with the redirect/alias entry pages `projects*.html` and `about*.html` so both languages stay in sync). Styles live in [frame.css](frame.css) (and [styles.css](styles.css) for [404.html](404.html)), frame tiling and text fitting in [frame.js](frame.js), and offline caching in [sw.js](sw.js).

See [the project guide](AGENTS.md) for quick checks and [third-party notices](THIRD_PARTY_NOTICES.md) for bundled assets.
