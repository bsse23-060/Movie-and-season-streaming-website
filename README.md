# PopAura — Movie and Series Discovery

[Open the live catalogue demo](https://bsse23-060.github.io/Movie-and-season-streaming-website/) · [Direct search route](https://bsse23-060.github.io/Movie-and-season-streaming-website/search/)

An accessible, responsive catalogue prototype showcasing search, format filters, and a browser-local watchlist. Browse six fictional titles and three separately labelled historical film records. Search the archive by year, place, title or genre, and save titles from either collection together. The public deployment deliberately uses no streaming providers, embedded players, third-party requests, API keys or real media.

## Run locally

The standalone demo source lives in `demo/` on the `main` branch. Use a local HTTP server (for example, `python -m http.server 8000 --directory demo`) and open http://localhost:8000. Run the logic regression tests with `node --test demo/catalogue.test.mjs`. Run `npm run build:pages` to produce the dependency-free static export in `dist/catalogue/`. The `gh-pages` branch is the deployed copy; its root, search route and fallback are supported. The build deliberately never exports the old Angular bundle.

## Legacy Angular source

The original Angular project is preserved on `main` for study only. Its legacy runtime dependency lockfile has known security advisories; do not deploy the Angular server or old compiled assets without migrating and retesting the dependencies. The former direct Angular Pages deployment command has been removed. Its previous external player is disabled and its embedded TMDB key removed. The standalone catalogue demo is independent of that application and does not require API access. A production media service would require verified distribution rights and an authorized provider; playback is not offered here. If the previously committed API key was intended to remain secret, rotate it in its provider account because older commits retain history.

Watchlist data stays in the current browser and synchronizes across open tabs. If browser storage is blocked, the interface clearly identifies the watchlist as temporary. Clear filters restores the complete catalogue without removing saved titles. No sign in, billing, media files or external analytics are part of this demo.

## Discovery and browser QA

Search handles accents and punctuation; the format, query and sort order persist in the address bar for bookmarking or sharing. The watchlist stays browser-local rather than becoming part of a shared URL. Sorting supports catalogue order, newest-first and title order. To reproduce functional browser QA locally, run `npm run build:pages`, install Playwright and Chromium, then `python tests/catalogue_browser.py`. Checks exercise the exported search route, reload, cross-tab saving, the 320px mobile layout and absence of external requests.

## Film archive sources

These are catalogue records, not streaming links. Titles and years come from the Library of Congress; the short descriptions are written for PopAura. The app does not request any media, images or remote metadata.

- [The Great Train Robbery (1903), record 00694220](https://www.loc.gov/item/00694220/)
- [A Trip Down Market Street Before the Fire (1906), record 00694408](https://www.loc.gov/item/00694408/)
- [The San Francisco Disaster (1906), record 00694433](https://www.loc.gov/item/00694433/)

Try **Film archive** and search **1906 San Francisco** to compare a street scene before the earthquake with the aftermath. The current collection is part of a saved search link; individual watchlists are not.
