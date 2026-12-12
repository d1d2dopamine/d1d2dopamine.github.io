"""Check each possible ikna asset rename without touching the generated files."""

import unittest
from unittest.mock import patch

import check_links


class IknaDownloadsTest(unittest.TestCase):
    def test_rejects_each_renamed_download(self):
        pages = {name: check_links.Page(check_links.project_file(name))
                 for name in check_links.IKNA_PAGES}
        self.assertEqual(check_links.check_ikna_downloads(pages), 20)

        for name, page in pages.items():
            path = check_links.project_file(name)
            html = path.read_text(encoding="utf-8")
            for filename in page.downloads:
                with self.subTest(page=name, filename=filename):
                    url = check_links.IKNA_URL + filename
                    changed = html.replace(url, url + ".renamed", 1)
                    with patch("check_links.project_file") as source:
                        source.return_value.read_text.return_value = changed
                        broken = check_links.Page(path)
                    with self.assertRaises(ValueError) as failure:
                        check_links.check_ikna_downloads({**pages, name: broken})
                    self.assertIn(name, str(failure.exception))
                    self.assertIn(filename + ".renamed", str(failure.exception))


if __name__ == "__main__":
    unittest.main()
