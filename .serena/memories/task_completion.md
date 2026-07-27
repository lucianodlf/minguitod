# Task Completion

Before considering any coding task done, run in this order (matches CI):
```bash
pnpm lint
pnpm typecheck
pnpm test:ci
pnpm build
```
All four must pass. `test:ci` (not `test`) is what CI runs (`--ci --passWithNoTests`).
