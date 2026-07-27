# Suggested Commands

```bash
pnpm install                        # first run / after package.json changes
pnpm dev                            # dev server
pnpm build                          # production build
pnpm typecheck                      # tsc --noEmit
pnpm lint                           # ESLint (flat config, eslint-config-next)
pnpm test                           # Jest, all tests
pnpm test:watch
pnpm test:coverage
pnpm test -- search.test.ts         # single test file
pnpm test -- -t "test name"         # single test by name
```

CI (`.github/workflows/ci.yml`) runs, in order, on every push/PR to `main`: lint -> typecheck -> test:ci -> build. Reproduce this order locally before considering work done (see `mem:task_completion`).

No env vars, no `.env` files — local-first app, nothing to configure.
