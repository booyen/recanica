# Changesets

Every PR that changes a published package adds a changeset:

```bash
pnpm changeset
```

`recanica` (CLI) and `@recanica/mcp` share one version so the method, rules snapshot and tools stay in step.
On merge to `main`, the Release workflow opens a "Version Packages" PR; merging it publishes both packages to npm
(requires the `NPM_TOKEN` repository secret).
