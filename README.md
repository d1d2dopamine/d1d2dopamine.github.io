# d1d2dopamine.is-a.dev

[Open the live portfolio](https://d1d2dopamine.is-a.dev/) · [Русская версия](https://d1d2dopamine.is-a.dev/ru.html)

A small bilingual portfolio for my apps, tools and research. GitHub Pages serves the files directly. The site has no front-end framework, external font requests or analytics.

## Run locally

Open `index.html` or `ru.html` for a quick look. Direct file access skips the service worker. For offline testing, run this from the repository root:

```sh
python3 -m http.server --bind 127.0.0.1 8000
```

Open `http://127.0.0.1:8000/` or `http://127.0.0.1:8000/ru.html`. Press Ctrl+C to stop the server. No build is needed for a preview.

## Make a change

- Edit copy and markup in [scripts/build.py](scripts/build.py). Keep English and Russian in sync.
- When changing [styles.css](styles.css) or [site.js](site.js), bump `STYLE_V` or `SCRIPT_V` in the generator. Update the matching URL in `VERSIONED` and bump `CACHE` in [sw.js](sw.js).
- Run `python3 -B scripts/build.py`. Commit the regenerated pages with the source. In the same commit, describe any visible changes under **Unreleased** in the [Changelog](CHANGELOG.md).
- If the checks change, update the commands below to match the workflow.

## Check the generated pages

From a clean checkout, run these commands in a POSIX shell with Git, Python 3.10+ and Node.js. The first command rewrites all seven HTML files.

```sh
python3 -B scripts/build.py
git diff --exit-code -- '*.html'
test -z "$(git ls-files --others --exclude-standard -- '*.html')"
node --check site.js
node --check sw.js
python3 -B scripts/check_links.py
python3 -B scripts/test_ikna_downloads.py -v
```

Both Git checks should pass without output. [The link checker](scripts/check_links.py) verifies local files, project links, language pairs and offline asset URLs without contacting external sites.

[Check portfolio](.github/workflows/portfolio-check.yml) runs on pushes to `work/*` branches that contain the workflow, such as `work/mobile`. It skips `main`, tags and nested names like `work/mobile/test`. A green run does not publish to GitHub Pages or test a browser.

## Before an ikna release

The English and Russian home and project pages each link to [five release filenames](scripts/ikna-downloads.txt). The link checker compares all 20 buttons with this list. The test renames each target in memory and checks that the mismatch is caught. Neither command contacts GitHub or verifies a built file.

Before publishing ikna, compare its `tools/ci/ikna-downloads.txt` with this list and check the actual build outputs in the ikna repository. Keep both lists identical: one filename per line, sorted, with a final newline. If a name must change, update both lists and [the page generator](scripts/build.py), regenerate the pages and run the checks above.

## Try it offline

1. Open the local English home page in Chrome. Under **DevTools → Application → Service Workers**, wait for `sw.js` to activate. Leave **Bypass for network** off.
2. Select **Offline**. Open **Projects → Jump to a project → Kyorin**, then choose **RU**. The Russian page should open at `projects-ru.html#kyorin` with Kyorin in view.
3. Reload normally, not with Shift. Check that the page still has its styling and **Обо мне** opens. Turn **Offline** off and reload before stopping the server.

This tests a lost connection, not a server error. The worker saves all six English and Russian pages and the root URL. Extra images and fonts may need a prior visit. External downloads still need a connection.

See [the project guide](AGENTS.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
