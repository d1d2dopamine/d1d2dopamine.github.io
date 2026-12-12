# Changelog

## Unreleased

[The initial site changes](https://github.com/d1d2dopamine/d1d2dopamine.github.io/compare/5a398b8a736dfcaf8df832e76506ef5c756b0e99...f817935afdf63ebf9a15ad59720fadcb52c5f9fc) are on `work/portfolio-mobile-20261212`, not the live site.

### Navigation

- On phones, the language switch is easier to tap and tooltips no longer widen the page. **Skip to content** moves keyboard focus below the header.
- **Download ikna** shows the Android, Windows and Linux options without starting a download.
- [Kyorin](https://github.com/d1d2dopamine/kyorin) joins the app list. **Jump to a project** links to all seven projects, even without JavaScript.
- Switching languages keeps your category filter or returns you to the same project or ikna download options.

### Loading and offline use

- The site uses smaller [WOFF2 fonts](THIRD_PARTY_NOTICES.md#typography) with TTF fallbacks. Browsers can reuse cached fonts and images across pages.
- Incomplete updates leave the last working offline copy in place. On a 500, 502, 503 or 504 error, the browser can show a compatible saved copy of the exact page.

### Checks

[GitHub Actions](.github/workflows/portfolio-check.yml) rebuilds seven pages and checks JavaScript syntax, local links, language pairs and offline asset URLs on pushes to any `work/*` branch that contains this workflow. It doesn't publish the site.

The checks now flag missing, duplicate or renamed ikna downloads on both language versions of Home and Projects. A [regression test](scripts/test_ikna_downloads.py) tries each of the 20 links with a changed filename.
