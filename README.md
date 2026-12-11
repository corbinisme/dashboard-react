# Corbin Rose Dashboard

## Development

Install Node.js 20.19+ or 22.12+, then run:

```powershell
npm install
npm start
```

Open http://localhost:3000. `npm run dev` also starts the Vite development server.

Requests to `/util` are forwarded during development to
`https://corbinrose.com/good/`, preserving the previous CRA proxy target. To
use a different PHP server, create `.env.local` in the project root:

```text
VITE_PROXY_TARGET=http://localhost:8000
```

Restart the development server after changing the setting. The target must
serve the PHP endpoints, such as `/util/proxy.php` and `/util/loadRSS.php`.
These PHP files are not included in this repository. Vite does not execute PHP.
Do not put PHP files in `public` while using the Vite dev server: they may be
served as source instead of executed.

## Widgets

Widget definitions live in `src/data/widgets.json`; the pages and default widget
placements live in `src/data/layout.json`. Each widget definition specifies its source, display settings, and
`showFeaturedImages`. Set that option to `false` to hide the separate featured
image (images embedded in article descriptions are unaffected). For scraped
images this also skips the per-article requests.

Sources may return RSS-to-JSON (`rss`), a JSON array (`array`), a JSON object
with a `data` array (`data`), or Atom (`atom`). Set `endpoint` to `proxy` or
`loadRSS` to use the corresponding PHP endpoint, or omit it for direct
requests. Optional `fields` map `title`, `link`, and `image` to source fields.
Use `imageSource: "article"` to fetch Open Graph images from article pages or
`"description"` to extract them from descriptions. `limit`, `hideDescription`,
and `decodeTitle` support sources that need those adjustments.

For a category dropdown, supply `categories` as label/value pairs,
`defaultCategory`, and a `{category}` placeholder in the source URL. The
`display` can be `list` or `verse` for the special non-carousel widgets;
otherwise it defaults to a carousel.

The layout lists pages and widgets in display order. Each widget placement has
a page ID, a desktop width (`columns` out of 12), and a desktop `slides` count.
Widgets use the full width on small screens. Add a widget definition and a
corresponding placement to include it in the dashboard.

Select **Edit layout** to drag widgets by their handles or use the move buttons.
Use the controls to change their page, width, or desktop slide count; moving a
widget to another page places it at the end of that page. Changes save
immediately to this browser's local storage, not to the JSON file or other
devices. Select **Done editing** to hide the controls. Newly added default
widgets appear alongside an existing saved layout.

For carousel widgets, edit mode can also override **Show featured images**.
The widget definition remains the default until a user changes this setting;
images embedded in descriptions are not affected.

## Content filters

The initial filters are defined in `src/data/filterRules.js`. In **Edit
layout**, open **Content filters** to add or remove any filter, including
defaults. Changes are saved in this browser. Previously saved personal
filters are retained when upgrading. Matching is case-insensitive and requires
whole words or phrases, not parts of words. Titles and description text are
checked, including descriptions that a widget does not display. Filtering
happens in the browser after the source is fetched.

## Testing and building

Tests and their setup live in `test/`, mirroring the relevant source folders.

```powershell
npm test -- --run
npm run build
npm run preview
```

The production build is written to `build` for deployment at
`https://corbinrose.com/good/`. Deploy its contents to the server's `good`
directory, including the updated `index.html` and `.htaccess`. On Apache,
enable `mod_rewrite` and allow overrides; other servers must serve
`/good/index.html` for React routes such as `/good/educational`.
Deploy the PHP endpoints separately at `/good/util/`; the Vite development
proxy is not used in production or by `npm run preview`. Preview the build at
http://localhost:4173/good/.

The JavaScript and CSS are built as `build/index.js` and `build/index.css`,
with no content hashes. After the initial deployment, replace those two files
on the server for each build. Deploy any changed HTML or other assets as well.
Because the filenames do not change, configure caching to revalidate these
files so visitors receive updates.
