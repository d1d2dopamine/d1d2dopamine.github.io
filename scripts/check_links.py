#!/usr/bin/env python3
"""Check the generated portfolio without contacting external sites."""

import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]


def project_file(name: str) -> Path:
    """Check each component before opening it; never follow links out of the checkout."""
    relative = Path(name)
    if relative.anchor or ".." in relative.parts:
        raise ValueError(f"Invalid project path: {name!r}")
    path = ROOT
    for part in relative.parts:
        path = path / part
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink in {name!r}")
    return path


HOST = project_file("CNAME").read_text(encoding="utf-8").strip()


def local_file(source, link):
    url = urlsplit(urljoin(f"https://{HOST}/{source}", link))
    if url.scheme not in ("http", "https") or url.hostname != HOST:
        return None
    name = unquote(url.path).lstrip("/") or "index.html"
    if not project_file(name).is_file():
        raise ValueError(f"{source}: missing local file for {link!r}")
    return name


def check_stylesheet():
    css = project_file("styles.css").read_text(encoding="utf-8")
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.DOTALL)
    urls = re.findall(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)""", css, re.I)
    assets = 0
    for double, single, plain in urls:
        value = (double or single or plain).strip()
        if not value:
            raise ValueError("styles.css: empty url()")
        if not value.startswith("#") and local_file("styles.css", value):
            assets += 1
    return assets


class Page(HTMLParser):
    def __init__(self, path: Path):
        super().__init__()
        self.name = path.name
        self.ids = set()
        self.cards = {}
        self.titles = {}
        self.index = {}
        self.card_id = None
        self.in_index = False
        self.catalog = False
        self.capture = None
        self.label = ""
        self.links = []
        self.alternates = {}
        self.current = []
        self.switches = []
        self.lang = ""
        self.feed(project_file(self.name).read_text(encoding="utf-8"))
        self.close()
        if self.catalog:
            for key in sorted(self.cards.keys() | self.index.keys()):
                if key not in self.cards or key not in self.index or self.index[key] != self.titles.get(key):
                    raise ValueError(f"{self.name}: project index entry for #{key} is missing or mislabeled")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            if not a["id"] or a["id"] in self.ids:
                raise ValueError(f"{self.name}: missing or duplicate id {a['id']!r}")
            self.ids.add(a["id"])
        if "data-category" in a:
            if not a.get("id"):
                raise ValueError(f"{self.name}: project without an id")
            self.cards[a["id"]] = a["data-category"]
            self.card_id = a["id"]
        if "data-filter-bar" in a:
            self.catalog = True
        if tag == "details" and "project-jump" in a.get("class", "").split():
            self.in_index = True
        if tag == "a" and self.in_index:
            link = a.get("href", "")
            if not link.startswith("#"):
                raise ValueError(f"{self.name}: expected a project fragment, got {link!r}")
            self.capture = (tag, self.index, unquote(link[1:]))
        if tag in ("h2", "h3") and self.card_id:
            self.capture = (tag, self.titles, self.card_id)
        if tag == "html":
            self.lang = a["lang"]
        if a.get("aria-current") == "page":
            self.current.append(a["href"])
        if "lang-switch" in a.get("class", "").split():
            self.switches.append((a["hreflang"], a["href"]))
        if tag == "link" and a.get("rel") == "alternate":
            self.alternates[a["hreflang"]] = a["href"]
        for key in ("href", "src"):
            if key in a:
                self.links.append(a[key])

    def handle_data(self, data):
        if self.capture:
            self.label += data

    def handle_endtag(self, tag):
        if self.capture and self.capture[0] == tag:
            _, names, key = self.capture
            label = " ".join(self.label.split())
            if not label or key in names:
                raise ValueError(f"{self.name}: missing or duplicate label for #{key}")
            names[key] = label
            self.capture = None
            self.label = ""
        if tag == "details":
            self.in_index = False
        if tag in ("li", "article"):
            self.card_id = None

    def local(self, link):
        return local_file(self.name, link)

    def check_language(self, pages):
        if len(self.current) != 1 or self.local(self.current[0]) != self.name:
            raise ValueError(f"{self.name}: expected one current navigation link")
        if len(self.switches) != 1:
            raise ValueError(f"{self.name}: expected one language switch")
        lang, href = self.switches[0]
        other = pages[self.local(href)]
        if (lang == self.lang or lang != other.lang
                or self.local(self.alternates[lang]) != other.name
                or self.local(self.alternates[self.lang]) != self.name
                or self.cards != other.cards):
            raise ValueError(f"{self.name}: inconsistent language pair with {other.name}")


def main():
    pages = {p.name: Page(p) for p in ROOT.glob("*.html")}
    assets = check_stylesheet()
    worker = project_file("sw.js").read_text(encoding="utf-8")
    keys = set(re.findall(r"""['"]([^'"\s]+\?v=[^'"\s]+)['"]""", worker))
    links = fragments = 0
    for page in pages.values():
        if page.name != "404.html":
            page.check_language(pages)
            missing = keys.difference(page.links)
            if missing:
                raise ValueError(f"{page.name}: missing offline asset URLs {sorted(missing)}")
        for link in page.links:
            target = page.local(link)
            if target is None:
                continue
            links += 1
            url = urlsplit(link)
            if target in pages and url.fragment:
                if unquote(url.fragment) not in pages[target].ids:
                    raise ValueError(f"{page.name}: missing target for {link!r}")
                fragments += 1
            if (target in ("styles.css", "site.js", "assets/avatar-d1d2.png")
                    and f"{target}?{url.query}" not in keys):
                raise ValueError(f"{page.name}: {link!r} is not in sw.js")
    print(f"Checked {len(pages)} pages, {links} local links, {fragments} fragments, {assets} CSS assets")


if __name__ == "__main__":
    main()
