# Akshay Singh — Portfolio

Cinematic portfolio showcasing data science, AI security, projects, and leadership.

## Run locally

Serve the repository root with any static file server, for example `python -m http.server 8000`, then open `http://localhost:8000`.

The website uses HTML, CSS, and JavaScript; its portrait, fonts and downloadable résumé are included in `assets/`. No environment variables or build dependencies are required.

## Smoke checks before publishing

From the repository root, run:

```bash
python tests/check_site.py
node --check app.js
```

The first command checks local asset paths, same-page anchors, duplicate element IDs,
and ARIA ID references using only the Python standard library. The second checks
JavaScript syntax (requires Node.js). Neither command makes network requests.
These checks do not replace a browser test: manually open the project dialogs,
verify the résumé download, and try keyboard navigation and the mobile menu.
