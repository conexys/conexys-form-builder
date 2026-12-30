# Changesets

Los cambios de versión se describen con [changesets](https://github.com/changesets/changesets).

- `pnpm changeset`: crea un changeset (elige paquetes y tipo de cambio: patch/minor/major).
- `pnpm changeset status`: revisa los changesets pendientes.
- `pnpm changeset version`: aplica los cambios de versión y genera/actualiza changelogs.
- `pnpm changeset publish`: publica las versiones pendientes (requiere credenciales de npm).

La primera publicación (`0.1.0`) es manual con OTP (ver `docs/releasing.md`). A partir de esa versión se puede configurar Trusted Publishing con GitHub Actions y usar el workflow `Release`.
