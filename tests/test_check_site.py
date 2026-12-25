"""Regression fixtures for the offline reference checker."""

import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from check_site import check_site


class ReferenceChecks(unittest.TestCase):
    def check(self, html, css=""):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_text(html, encoding="utf-8")
            (root / "style.css").write_text(css, encoding="utf-8")
            (root / "portrait.webp").touch()
            (root / "font.woff").touch()
            return check_site(root)

    def test_explicit_index_links_check_the_fragment(self):
        errors = self.check(
            '<a href="./index.html?view=1#missing">broken</a>'
            '<a href="index.html#ok">valid</a><section id="ok"></section>'
        )
        self.assertEqual(errors, ["Missing page anchor: ./index.html?view=1#missing"])

    def test_root_relative_assets_fail_subpath_preflight(self):
        errors = self.check(
            '<img src="/portrait.webp">',
            '@font-face { src: url("/font.woff"); }',
        )
        self.assertEqual(errors, [
            "Non-portable local path: /portrait.webp",
            "Non-portable local path: /font.woff",
        ])

    def test_relative_assets_and_external_links_are_accepted(self):
        self.assertEqual(self.check(
            '<img src="./portrait.webp"><a href="https://example.invalid/#x">link</a>'
            '<a href="#caf%C3%A9">link</a><section id="café"></section>',
            '@font-face { src: url("font.woff"); }',
        ), [])

    def test_parent_traversal_is_rejected(self):
        self.assertEqual(self.check('<a href="../portrait.webp">link</a>'), [
            "Non-portable local path: ../portrait.webp"
        ])


if __name__ == "__main__":
    unittest.main()
