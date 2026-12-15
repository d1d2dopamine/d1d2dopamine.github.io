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

Edit [scripts/build.py](scripts/build.py) for shared copy or page markup, then run `python3 scripts/build.py` to regenerate the committed HTML. Styles live in [styles.css](styles.css), navigation and filters in [site.js](site.js), and offline caching in [sw.js](sw.js). Keep the English and Russian pages in sync.

See [the project guide](AGENTS.md) for quick checks and [third-party notices](THIRD_PARTY_NOTICES.md) for bundled assets.
