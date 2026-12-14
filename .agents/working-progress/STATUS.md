---
updated: 2026-12-13
focus: ["006"]
---

# Estado

## Foco
- [006] Sitio estático en AWS con CDK y subdominio Cloudflare (doing, paso 4 hecho, paso 5 en curso)

## Último hecho
- Stack `MinguitodSite` en `CREATE_COMPLETE`, con 8 recursos incluido el budget `minguitod-monthly`.
- Certificado ACM `ISSUED` tras crear el CNAME de validación en Cloudflare (nube gris). El registro A de `minguitod-demo` ya se borró.
- `infra/scripts/02-deploy-infra.sh` escribe `infra/cdk-outputs.json` con `aws cloudformation describe-stacks`. El `--outputs-file` de CDK lo dejaba en `{}` en un run sin cambios.
- `docs/deploy-aws.md` paso 4 aclara que el CNAME de validación se crea a mano, que el A convive hasta el paso 5 y cómo seguir el estado del certificado.
- Plan de [006]: marcados F1, F2, P3.1 a P3.3, V2 y V3. Desvío anotado en `## Desvíos`.

## Próximo paso
- P3.4: crear en Cloudflare el CNAME `minguitod-demo` hacia `d3p2ciqsbmj2q1.cloudfront.net`, DNS-only.
>cm Completado
> resp: Anotado, P3.4 queda cerrado.
- P3.5: `./infra/scripts/04-publish-site.sh`.
>cm Al ejecutar el script, se me pido actualizar a nuva version de next por bulnerabilidad conocida. Decidi hacerlo. Resultado:

```bash
Next.js quedó en 16.5.1 (next --version lo confirma), en el worktree /home/rafiki/Projects/MinguitoD-next-16.5.1, rama chore/next-16.5.1, commit e89f538. El checkout original no cambió. No abrí PR: hay remoto en GitHub, pero no me diste permiso, así que dime si quieres que lo abra.

- Duplicados: no había trabajo equivalente. El único PR abierto es el bump de GitHub Actions ([4]).
- Config: experimental.agentUpgrade: "security" quedó en next.config.ts, porque 16.5.1 lo soporta. El resto de la config sigue igual.
- Verificación: lint, typecheck y build pasan.
- Tests: 9 tests fallan, 5 de NoteCard y 4 de SearchModal. Fallan igual en main con 16.4.3, así que no los causó la actualización, pero siguen rotos.
- Telemetría: el comando de success se ejecutó sin errores.
- Para usarlo: haz git merge chore/next-16.5.1 desde main, o entra al worktree. Después ejecuta pnpm install y reinicia pnpm dev.
```
> resp: Verificado en `main`: `e89f538` ya tiene Next 16.5.1 (el commit del worktree estaba fusionado). Con esa versión lint, typecheck y `pnpm build` pasan y `out/index.html` y `out/settings/index.html` se generan. Los 9 tests rotos de NoteCard y SearchModal siguen pendientes, no los toqué.
>cm Pero quedo error al hacer install y dev. Un bucle de error:
Watchpack Error (watcher): Error: ENOSPC: System limit for number of file watchers reached, watch '/home/rafiki/Projects/MinguitoD'
Watchpack Error (watcher): Error: ENOSPC: System limit for number of file watchers reached, watch '/home/rafiki/Projects'
Watchpack Error (watcher): Error: ENOSPC: System limit for number of file watchers reached, watch '/home/rafiki'
Watchpack Error (watcher): Error: ENOSPC: System limit for number of file watchers reached, watch '/home'
...
> resp: Causa confirmada, no es del bump de Next. `fs.inotify.max_user_watches` es 65536 y VS Code (3 procesos node) usa unos 64900, así que no queda margen para `next dev`. Con Turbopack, `pnpm dev` arranca pero `/` devuelve 500 ("OS file watch limit reached"). Solución definitiva, la corres tú porque pide sudo: `echo fs.inotify.max_user_watches=524288 | sudo tee /etc/sysctl.d/99-inotify.conf && sudo sysctl --system`. Sin sudo, probé que funciona `WATCHPACK_POLLING=true pnpm exec next dev --webpack` (`/` y `/settings/` dan 200).

>cm no complete el publish, revisa antes, tiene que quedar andando localmente. que no queden worktrees no necesarios
> resp: Hecho. Quité el worktree `MinguitoD-next-16.5.1` y la rama `chore/next-16.5.1` (estaba limpio y en el mismo commit que `main`); `git worktree list` muestra solo el checkout principal. `pnpm install --frozen-lockfile` está al día y el build local pasa, así que `./infra/scripts/04-publish-site.sh` está listo para correrlo tras arreglar el límite de watchers (el script solo hace install, build y sync, no usa dev).
- Verificar con `./infra/scripts/05-verify.sh https://minguitod-demo.lucianodlf.com.ar`.

## Esperando tu decisión
- El MCP `aws-mcp` apunta al perfil root `lucianodlf`, y en esta sesión sus herramientas no cargaron.
- El rol OIDC exige `repo:lucianodlf/minguitod`, en minúsculas. Si el repo en GitHub tiene otra capitalización, el login falla en el paso 6.

## Verificación manual pendiente
- V5: confirmar el budget con `aws budgets describe-budgets --account-id 088912425790 --profile minguitod` y que el email sea el correcto. No lo ejecuté.
- P4.2: suscribir la distribución al plan flat-rate Free de CloudFront y anotarlo.
- V7 y V8: sitio en HTTPS, crear, editar y buscar notas, y recargar `/settings/` sin 404.

## Futures
- Últimos 3 cerrados: 0 feat, 1 refactor/chore/fix; feat sin chequeo: 0.

<!-- wp:status -->
