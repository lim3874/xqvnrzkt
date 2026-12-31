# Script Archive

Public static frontend for the script archive, version 1.22.0.

The page uses a public bootstrap snapshot, then checks the existing public read-only archive API every minute. Search, tag filters, sorting and pagination run locally. GIF previews load near the viewport. New visits start in dark mode.

GitHub Actions generates the initial snapshot from the public archive API and publishes it to GitHub Pages. Pushes to `main` publish directly. Change notifications and twice-hourly scheduled runs check revision.json and skip redundant deployments. Run `node scripts/build-pages.mjs` from the repository root to prepare the same files locally in `_site/`.

Version 1.19.2 normalizes invisible title characters and removes confirmed duplicates before pagination, including saved browser data and background refreshes. Conflicting publication links, lengths, dates and categories remain separate.

Version 1.20.3 validates post URLs and excludes audited incorrect images during builds and live refreshes. See RELEASE_NOTES_v1.20.3.md.
