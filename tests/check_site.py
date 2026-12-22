"""Offline checks for the portfolio's local assets and HTML references."""

import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.urls = []
        self.idrefs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        for attr in ("src", "href"):
            if attrs.get(attr):
                self.urls.append(attrs[attr])
        for attr in ("aria-controls", "aria-labelledby", "aria-describedby"):
            self.idrefs.extend((attrs.get(attr) or "").split())


def check_site(root, file_exists=None):
    """Return the reference errors without fetching any external URLs."""
    root = Path(root)
    if file_exists is None:
        file_exists = lambda path: (root / path).is_file()
    page = SiteParser()
    page.feed((root / "index.html").read_text(encoding="utf-8"))
    errors = [f"Duplicate id: {key}" for key, count in page.ids.items() if count > 1]
    errors.extend(f"Missing ARIA target: {key}" for key in page.idrefs if key not in page.ids)

    for url in page.urls:
        parts = urlsplit(url)
        if parts.scheme or parts.netloc:
            continue
        if parts.path:
            if not file_exists(unquote(parts.path).lstrip("/")):
                errors.append(f"Missing local file: {url}")
        elif parts.fragment and unquote(parts.fragment) not in page.ids:
            errors.append(f"Missing page anchor: {url}")

    # Font URLs are relative to style.css, which is at the repository root.
    css = (root / "style.css").read_text(encoding="utf-8")
    for block in re.findall(r"@font-face\s*\{([^}]+)\}", css):
        for url in re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", block):
            parts = urlsplit(url.strip())
            if not parts.scheme and not parts.netloc:
                if not file_exists(unquote(parts.path).lstrip("/")):
                    errors.append(f"Missing font asset: {url}")
    return errors


if __name__ == "__main__":
    errors = check_site(Path(__file__).resolve().parents[1])
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    print("Portfolio local asset and HTML reference checks passed.")
