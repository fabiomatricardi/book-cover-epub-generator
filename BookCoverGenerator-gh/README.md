# GitHub Pages variant

This folder holds **only** the differences needed to publish the app to GitHub Pages.
The local app keeps using `vite.config.ts` and `start.ps1`.

## Build

```powershell
npm run build:pages
```

Output: `BookCoverGenerator-gh/dist/` (gitignored).

Preview the static build locally:

```powershell
npm run preview:pages   # http://localhost:4174
```

## Differences from the local app

- `base: './'` so it works under `https://<user>.github.io/<repo>/`.
- `VITE_STATIC_HOST=true` (from `.env`): the status bar shows
  “Static hosting · GitHub Pages” and hides the Shut down button, because a
  static host has no `/__studio/status` or `/__studio/shutdown` endpoints.
- No Vite control plugin is loaded.

Everything else (covers, PNG/JPG/SVG/PDF, EPUB) runs entirely in the browser.

## Deployment

`.github/workflows/deploy-pages.yml` at the repository root builds this folder
and deploys its `dist/` with `actions/upload-pages-artifact` + `actions/deploy-pages`.

Live URL: <https://fabiomatricardi.github.io/book-cover-epub-generator/>
