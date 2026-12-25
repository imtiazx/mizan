# Publish

## How it fits together

```mermaid
flowchart LR
  V[Visitor] --> C{Cloudflare<br/>imtiazx.com}
  C -- "/lab/mizan and below" --> M[Worker mizan<br/>this repository]
  C -- "everything else" --> P[Portfolio<br/>imtiazx/imtiazx.com]
```

Both projects share one domain. A rule in `wrangler.jsonc`, called a route, tells Cloudflare which addresses
belong to Mizan. A route wins over the rest of the site, so the portfolio doesn't need to know about it.
Its Lab page only has a normal link.

The address stands in three places. If you ever change it, change all three:
`basePath` in `next.config.mjs`, `lib/site.ts`, and `wrangler.jsonc` (`pattern` and `base_path`), plus the paths in
`public/_headers`.

## The first time

1. In the Cloudflare dashboard, open **Workers & Pages** and create a new application from a Git repository.
2. Choose `imtiazx/mizan`. The project name must be `mizan`, the same as `name` in `wrangler.jsonc`.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Leave the rest.
4. Save and deploy. After a few minutes, open https://imtiazx.com/lab/mizan.

Then every push to `main` publishes by itself.

## If something is wrong

| You see | Reason and repair |
|---|---|
| A yellow warning: routes will "serve Assets on a configured path" | Nothing is wrong. `base_path` takes care of it |
| The build says the name must match | The project in the dashboard is not called `mizan`. Rename it, or change `name` |
| Authentication or zone error for the route | The build token may not edit routes of imtiazx.com. Add the route by hand: Worker `mizan`, Settings, Domains & Routes, Add, Route, `imtiazx.com/lab/mizan*` |
| The portfolio's 404 page at `/lab/mizan` | The route is missing. See the line above |
| A page without colors | The base path differs between the three places above |
| You want the old version back | Worker `mizan`, Deployments, choose the older one, roll back |

`npm run preview` shows the finished site on your computer, with the same rules as Cloudflare.
