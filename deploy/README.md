# How the pages go live

Merge to `main`. When the checks pass, `.github/workflows/pages.yml` builds all three and puts them live:

| Page | How it gets there |
|---|---|
| cheatingkit.com | GitHub publishes it to Cloudflare Pages, project `cheatingkit-frontend` |
| cyber.cheatingkit.com | GitHub publishes it to Cloudflare Workers, `cheatingkit-cyber` |
| breach.cheatingkit.com | the same, `cheatingkit-breach` |

A new page may need a new server version (CyberKit, BreachKit). Merge that one first.

## When node03 is off

The pages stay up, because Cloudflare has them. Only `/api/` goes on to node03, through its tunnel (`worker.js`). Without node03,
signing in, checks and reports say they can't reach the server. Turn node03 on and they work again. There is nothing to switch here.

To put the two pages live by hand, after `npx wrangler login`:

    npx vite build -c vite.cyber.config.js
    npx vite build -c vite.breach.config.js
    npx wrangler@4 deploy -c deploy/wrangler.jsonc -e cyber
    npx wrangler@4 deploy -c deploy/wrangler.jsonc -e breach

node03 also keeps its own copy, from the `pages` release. It shows that one if the Workers are ever taken away.

## Set it up once

- GitHub: the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID`. The token may edit Cloudflare Pages, Workers
  Scripts, and Workers Routes on cheatingkit.com.
- node03: copy `pages.sh` to `/data/pages/` and the two `cheatingkit-pages` files to `~/.config/systemd/user/`, then
  `systemctl --user daemon-reload && systemctl --user enable --now cheatingkit-pages.timer`.

## Look or go back

    journalctl --user -u cheatingkit-pages -n 20

To go back: `npx wrangler@4 rollback -c deploy/wrangler.jsonc -e cyber` (or `breach`). To go back for good, revert the merge.
node03's copy from before is in `/data/<kit>/web.previous`.
