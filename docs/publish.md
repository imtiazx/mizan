# Publish

## How it fits together

```mermaid
flowchart LR
  V[Visitor] --> P[Portfolio on Vercel<br/>imtiazx.com]
  P -- "/lab/mizan and below" --> M[Worker mizan on Cloudflare<br/>mizan.imtiazx.com]
```

The visitor always sees imtiazx.com. The portfolio is hosted on Vercel, and a rule in its `next.config.mjs`, called a
rewrite, fetches everything below `/lab/mizan` from `mizan.imtiazx.com`. That is the address of this repository's
Worker on Cloudflare. A subdomain costs nothing extra.

The address stands in three places. If you ever change it, change all three:
`basePath` in `next.config.mjs`, `lib/site.ts`, and `wrangler.jsonc` (`base_path`), plus the paths in
`public/_headers` and the rewrite in the portfolio.

## The first time

1. In the Cloudflare dashboard, open **Workers & Pages** and create a new application from a Git repository.
2. Choose `imtiazx/mizan`. The project name must be `mizan`, the same as `name` in `wrangler.jsonc`.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Leave the rest.
4. Save and deploy. After a few minutes, open https://mizan.imtiazx.com/lab/mizan/.
5. The portfolio needs the rewrite. Then https://imtiazx.com/lab/mizan works too.

Then every push to `main` publishes by itself.

## If something is wrong

| You see | Reason and repair |
|---|---|
| The build says the name must match | The project in the dashboard is not called `mizan`. Rename it, or change `name` |
| An error about the domain | Add it by hand: Worker `mizan`, Domains, add the custom domain `mizan.imtiazx.com` |
| The portfolio's 404 page at `/lab/mizan` | The rewrite is missing in the portfolio, or Vercel has not published it yet |
| A page without colors | The base path differs between the three places above |
| You want the old version back | Worker `mizan`, Deployments, choose the older one, roll back |

`npm run preview` shows the finished site on your computer, with the same rules as Cloudflare.
