# Normalizacion de URLs legacy en BD

Script para normalizar URLs legacy persistidas hacia URLs publicas de Cloudflare R2.

## Uso basico

```bash
node scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js
```

## Opciones

- `--batch=200` Tamano de lote para lectura.
- `--limit=0` Limite por tabla (0 = sin limite).
- `--dryRun=true` Solo simula cambios sin escribir en BD.
- `--tables=imagen_productos,imagen_tienda` Filtra tablas a procesar.
- `--maxMissingLog=20` Limite de keys faltantes a imprimir.

## Requisitos

- `.env.local` con `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
- `backend/.env.local` con variables de Cloudflare R2.

## Nota

- El script no persiste URLs de transform; solo escribe URLs publicas de origen R2.
- Si el objeto no existe en R2, la fila queda sin cambios y se reporta.
