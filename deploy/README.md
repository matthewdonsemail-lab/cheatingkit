# How the pages go live

Merge to `main`. When the checks pass, `.github/workflows/pages.yml` builds all three and puts them live:

| Page | How it gets there |
|---|---|
| cheatingkit.com | GitHub publishes it to Cloudflare Pages, project `cheatingkit-frontend` |
| cyber.cheatingkit.com | into the `pages` release; node03 fetches it within 2 minutes |
| breach.cheatingkit.com | the same |

A new page may need a new server version (CyberKit, BreachKit). Merge that one first.

## Set it up once

- GitHub: the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID`.
- node03: copy `pages.sh` to `/data/pages/` and the two `cheatingkit-pages` files to `~/.config/systemd/user/`, then
  `systemctl --user daemon-reload && systemctl --user enable --now cheatingkit-pages.timer`.

## Look or go back

    journalctl --user -u cheatingkit-pages -n 20

The pages from before are in `/data/<kit>/web.previous`. To go back for good, revert the merge.
