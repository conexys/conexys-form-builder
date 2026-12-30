# Ejecutar la demo

Guía rápida para levantar la demo de `@conexys/form-builder` en tu máquina y probarla desde otro ordenador de la misma red local.

## Requisitos

- Node ≥ 20 y pnpm ≥ 10.
- Ambos ordenadores en la misma red (Wi‑Fi o LAN).

## Opción recomendada: build + preview en red

Desde la raíz del repositorio:

```bash
cd /home/brauliorg/conexys-form-builder
pnpm install                      # solo la primera vez
pnpm build                        # compila schema/core/react y la demo
pnpm --filter @conexys/form-builder-demo exec vite preview --host 0.0.0.0 --port 4173
```

Averigua la IP local del servidor:

```bash
hostname -I
```

Abre desde el otro ordenador:

```
http://<IP-del-servidor>:4173
```

Ejemplo (sustituye por tu IP actual): `http://192.168.1.245:4173`.

Deja el terminal abierto mientras pruebas; para parar, `Ctrl+C`.

> Si cambias código, vuelve a ejecutar `pnpm build` y recarga la página.

## Opción desarrollo (hot reload de la demo)

```bash
pnpm build        # una vez: genera los dist de los paquetes del workspace
pnpm --filter @conexys/form-builder-demo exec vite --host 0.0.0.0 --port 5173
```

Abre `http://<IP-del-servidor>:5173`. Los cambios en `apps/demo` recargan solos; si tocas `packages/*`, hay que reconstruir el paquete correspondiente (`pnpm build`).

## En segundo plano (opcional)

```bash
cd /home/brauliorg/conexys-form-builder
nohup pnpm --filter @conexys/form-builder-demo exec vite preview --host 0.0.0.0 --port 4173 \
  > /tmp/form-builder-demo.log 2>&1 &
```

Comprobar que responde en el propio servidor:

```bash
curl -I http://127.0.0.1:4173
```

Ver el log:

```bash
tail -f /tmp/form-builder-demo.log
```

Parar el servidor cuando acabes:

```bash
pkill -f "vite preview"
```

## Si el otro ordenador no conecta

1. Confirma que está en la misma red y que la IP es correcta: `hostname -I`.
2. Comprueba que el puerto está escuchando: `ss -ltn | grep 4173`.
3. Prueba `ping <IP-del-servidor>` desde el otro ordenador.
4. Si hay firewall activo, permite el puerto:
   ```bash
   sudo ufw allow 4173/tcp
   ```
   (o el equivalente en tu distribución; reinicia la regla si usas otro gestor).
5. Si el router tiene **aislamiento de clientes** (habitual en redes de invitados), desactívalo o usa otra red.
6. Si el otro ordenador no está en la misma red local, necesitarás un túnel o desplegar la demo en un servidor; no lo cubre esta guía.

## Qué probar

- **Básico**: envía vacío para ver errores de validación; rellena y envía para ver el JSON de valores.
- **Editor**: añade controles desde la paleta, arrastra por el asa (⋮⋮) para reordenar, selecciona y edita propiedades y **Atributos de la app** (p. ej. `permission`), prueba undo/redo (`Ctrl/Cmd+Z`), el selector **Plantillas** de la toolbar y **Descargar JSON**.
- **Render**: muestra la definición editada; valida y envía.
- **Plugins**: control **Valoración** (estrellas) registrado con `controlPlugin`.
- **Plantillas**: carga **Registro** o **Contacto** en el editor o en render.

## Notas

- La demo guarda los cambios en memoria: al recargar vuelve a la definición inicial. Usa **Descargar JSON** para conservarlos.
- No tiene autenticación: pensada solo para pruebas en red local.
- Para ejecutar el e2e automatizado: `pnpm e2e` (build + Playwright en Chromium).
