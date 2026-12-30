# Publicación (npm)

Guía para mantener y publicar los tres paquetes del monorepo:

- `@conexys/form-builder-schema`
- `@conexys/form-builder-core`
- `@conexys/form-builder`

Orden de publicación: **schema → core → form-builder** (los dos últimos dependen del anterior).

## Estado de credenciales (30-12-2026)

- `~/.npmrc` tiene un token de npm; `npm whoami` devuelve `conexys`.
- El usuario `conexys` es dueño del scope `@conexys`; los tres nombres estaban libres en el registry.
- La cuenta tiene 2FA: cada `npm publish` manual requiere un **OTP** nuevo (caduca en ~30 s).
- `npm access list packages @conexys` / `npm org ls conexys` devuelven 403 con este token (el usuario/scope no es una org o el token es granular); no impide publicar si el OTP y la cuenta son correctos.
- `npm publish ./tarballs/… --dry-run` ejecutado con éxito el 30-12-2026 para los tres paquetes (schema/core/react 0.1.0).
- **Importante**: usa siempre `./tarballs/...` (con `./`). Sin él, `npm` interpreta la ruta como un spec de git (`ssh://git@github.com/tarballs/...`).

## Primera publicación (`0.1.0`) — manual con OTP

1. Verificación completa (desde la raíz):

   ```bash
   pnpm install
   pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
   pnpm build
   pnpm bundle:size
   pnpm check:packages
   pnpm e2e
   ```

2. Empaquetar (genera `./tarballs/*.tgz` y resuelve `workspace:*` a `0.1.0`):

   ```bash
   pnpm pack:packages
   ```

3. Comprobar los tarballs y hacer `npm publish --dry-run` de cada uno (no publica nada):

   ```bash
   tar -tzf tarballs/conexys-form-builder-schema-0.1.0.tgz | head
   tar -xOf tarballs/conexys-form-builder-schema-0.1.0.tgz package/package.json
   npm publish ./tarballs/conexys-form-builder-schema-0.1.0.tgz --dry-run
   npm publish ./tarballs/conexys-form-builder-core-0.1.0.tgz --dry-run
   npm publish ./tarballs/conexys-form-builder-0.1.0.tgz --dry-run
   ```

4. Publicar en orden, con un **OTP nuevo por comando** (los ejecuta Braulio):

   ```bash
   npm publish ./tarballs/conexys-form-builder-schema-0.1.0.tgz --access public --otp=XXXXXX
   npm publish ./tarballs/conexys-form-builder-core-0.1.0.tgz   --access public --otp=XXXXXX
   npm publish ./tarballs/conexys-form-builder-0.1.0.tgz        --access public --otp=XXXXXX
   ```

5. Verificar:

   ```bash
   npm view @conexys/form-builder-schema version
   npm view @conexys/form-builder-core version
   npm view @conexys/form-builder version
   ```

   Y una instalación limpia:

   ```bash
   mkdir -p /tmp/prueba-form-builder && cd /tmp/prueba-form-builder
   npm init -y && npm i @conexys/form-builder react react-dom
   ```

   El publish manual no lleva provenance. El `CHANGELOG.md` inicial ya está en el repositorio.

## Publicaciones siguientes

### Opción A — manual con OTP

Repetir el flujo con la versión nueva (`pnpm changeset`, `pnpm changeset version`, build, `pnpm pack:packages`, publish con OTP por tarball).

### Opción B — GitHub Actions con provenance (recomendado a partir de 0.1.0)

1. En npmjs.com, para cada paquete: **Settings → Trusted Publishing** y añadir:
   - Repository: `conexys/conexys-form-builder`
   - Workflow filename: `release.yml`
   - Environment: (dejar vacío o el que se configure)
2. Ejecutar **Actions → Release → Run workflow** en `main`.
   El workflow usa `id-token: write`, compila, valida, empaqueta y publica con `--provenance`; no necesita `NPM_TOKEN`.
3. Si se prefiere token en lugar de OIDC, crear un secreto `NPM_TOKEN` (granular con permiso de publish y bypass 2FA) y usarlo como `NODE_AUTH_TOKEN` en el workflow.

> El workflow `Release` asume que la versión de los paquetes ya está actualizada y que `release.yml` está configurado como Trusted Publisher. Si algún paso falla, no se ha publicado nada de ese paso en adelante.

## Notas

- No commitear `.npmrc` ni tarballs (`tarballs/` está ignorado).
- `publishConfig.access: "public"` está en los tres `package.json`.
- Los `package.json` publicados incluyen `dist`, `README.md` y `LICENSE`.
- `npm publish` de un tarball no ejecuta scripts del repo; el build debe hacerse antes (`pnpm build`).
- Si npm pide OTP y caduca, repetir el comando con un código nuevo; el paquete que ya se publicó no se republica.
