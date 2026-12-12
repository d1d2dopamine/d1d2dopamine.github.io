#!/usr/bin/env python3
"""Check the generated portfolio without contacting external sites."""

import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
HOST = (ROOT / "CNAME").read_text(encoding="utf-8").strip()


class Page(HTMLParser):
    def __init__(self, path: Path):
        super().__init__()
        self.name = path.name
        self.ids = set()
        self.cards = {}
        self.links = []
        self.alternates = {}
        self.current = []
        self.switches = []
        self.lang = ""
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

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

    def local(self, link):
        url = urlsplit(urljoin(f"https://{HOST}/{self.name}", link))
        if url.hostname != HOST:
            return None
        name = unquote(url.path).lstrip("/") or "index.html"
        if ".." in Path(name).parts or not (ROOT / name).is_file():
            raise ValueError(f"{self.name}: missing local file for {link!r}")
        return name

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
    worker = (ROOT / "sw.js").read_text(encoding="utf-8")
    keys = set(re.findall(r"""['"]([^'"\s]+\?v=[^'"\s]+)['"]""", worker))
    links = fragments = 0
    for page in pages.values():
        if page.name != "404.html":
            page.check_language(pages)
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
            if target in ("styles.css", "site.js") and f"{target}?{url.query}" not in keys:
                raise ValueError(f"{page.name}: {link!r} is not in sw.js")
    print(f"Checked {len(pages)} pages, {links} local links, {fragments} fragments")


if __name__ == "__main__":
    main()
