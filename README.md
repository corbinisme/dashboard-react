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

## Testing and building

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
