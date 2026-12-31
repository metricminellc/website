# Deployment and DNS notes

How metricmine.ai serves. Verified against GitHub Docs 2026-08-19; re-verify
values there before changing records.

## Pipeline

Merge to main runs `.github/workflows/deploy.yml`: withastro/action@v6
builds on Node 24 and uploads dist/, actions/deploy-pages@v5 publishes to
GitHub Pages. The Pages source for this repo is GitHub Actions, not a
branch, and the `github-pages` environment takes deployments from `main`
only.

## From a change to the live site (W-21)

1. A change is a pull request into `staging`. Its check is
   `gates (staging)`, which compares the site with the pipeline
   repository's `staging`. It is approved and merged with a merge commit,
   never a squash (W-22).
2. `staging` is not published, because GitHub Pages serves one site per
   repository. To look at it, build it on your own machine:

   ```bash
   git clone -b staging https://github.com/metricminellc/website.git
   cd website
   npm ci
   npm run build
   npm run preview
   ```

3. A release is one pull request from `staging` into `main`. Its check is
   `gates`, which compares the site with the pipeline repository's `main`
   and fails while `RELEASE_TAG` in src/consts.ts names a tag that is not
   there. It is approved and merged with a merge commit, never a squash.
   The merge publishes the site.
4. `staging` is then fast-forwarded to `main`, before anything else
   merges. Until that is done the next release counts as out of date.
   GitHub may offer to delete `staging` after the merge; it stays.

When the pipeline repository releases in the same round, it goes first: its
`main`, its tag and release, and its demo manifest. The site's release pull
request is opened after that. The check asks for the tag only, so the order
is what keeps the site from naming a release that nobody can download yet.

An urgent fix does not wait for `staging`. It is a pull request straight
into `main`, with the same check, approval, and merge commit. `main` is then
merged into `staging` with a merge commit. After a squash there, `staging`
would still count as behind `main`, and the next release could not merge.
Taking a release back goes the same way.

GitHub does not let the author of a pull request approve it, and nobody can
pass the rule on `main`. Whoever approves a pull request into `main` is
therefore never the one who opened it.

## Custom domain

Canonical host is the apex, https://metricmine.ai (W-03). The custom domain
is set in the repo's Pages settings, which GitHub stores server-side; no
CNAME file is needed with Actions-based deploys. The metricminellc org
carries a verified domain record for metricmine.ai, which protects against
Pages takeover.

## DNS records (GoDaddy, W-04)

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | metricminellc.github.io |

No wildcard records, ever: GitHub warns they enable subdomain takeover even
on a verified domain.

## metricmine.io (W-16)

metricmine.io and www.metricmine.io forward permanently (301) to
https://metricmine.ai through the registrar's domain forwarding. No code
and no record in this repository; the forward is checked with:

```bash
curl -sI http://metricmine.io | head -n 3
curl -sI https://www.metricmine.io | head -n 3
```

## HTTPS

Enforce HTTPS in Pages settings once the Let's Encrypt certificate
provisions. If the certificate stalls, remove and re-add the custom domain
and wait about fifteen minutes.

## Checks

```bash
dig +noall +answer metricmine.ai A
dig +noall +answer metricmine.ai AAAA
dig +noall +answer www.metricmine.ai CNAME
curl -sI https://metricmine.ai | head -n 6
```
