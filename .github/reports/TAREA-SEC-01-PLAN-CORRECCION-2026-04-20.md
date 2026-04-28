# PLAN DE CORRECCIÓN: TAREA-SEC-01

**Fecha:** 2026-04-20
**Estado actual:** FAILED (invalidado)
**Responsable:** Agente seguridad-integral
**Prioridad:** CRÍTICA

---

## 🚨 SITUACIÓN CRÍTICA DETECTADA

La TAREA-SEC-01 fue declarada completa el 21/04/2026, pero validación técnica actual revela:

- ❌ **3 vulnerabilidades high activas** (flatted: V-DEP-08, V-DEP-09)
- ⚠️ **Protección Git de .env sin validar** (V-SEC-01: falta verificar historial Git)
- ❌ **Triple desincronización** package.json ≠ node_modules ≠ commit validado
- ❌ **Build inestable** (TypeScript con errores)
- ❌ **Tests fallidos** (3 tests rojos)

**Conclusión:** Falsa validación. Estado real: **30-40% completada**.

**Nota:** Los archivos .env locales DEBEN permanecer en el workspace para funcionamiento del sistema. V-SEC-01 se valida verificando protección Git, NO eliminando archivos.

---

## 📋 PLAN DE REMEDIACIÓN QUIRÚRGICA

### FASE INMEDIATA (15 minutos)

#### Acción 1: Validar protección Git de archivos .env
```powershell
# 1. Verificar que .gitignore incluye archivos .env (excepto .example y .docker)
$gitignoreContent = Get-Content .gitignore
$requiredPatterns = @('.env', '.env.local', '.env.production', 'backend/.env.local')
$excludedPatterns = @('.env.example', '.env.docker')

foreach ($pattern in $requiredPatterns) {
    if ($gitignoreContent -match [regex]::Escape($pattern)) {
        Write-Host "✅ $pattern está en .gitignore" -ForegroundColor Green
    } else {
        Write-Host "❌ $pattern NO está en .gitignore" -ForegroundColor Red
    }
}

# 2. Verificar que archivos .env NUNCA se subieron a Git (todas las ramas)
git log --all --full-history -- .env .env.local backend/.env.local | Select-String "commit" | Measure-Object
# Resultado esperado: Count = 0 (ningún commit tocó estos archivos)

# 3. Si hay commits, verificar contenido
git log --all --full-history -p -- .env .env.local | Select-String "SUPABASE_SERVICE_ROLE_KEY|CLERK_SECRET_KEY" -Context 2
# Resultado esperado: vacío (sin secretos en historial)

# 4. Verificar que archivos locales existen y funcionan
Test-Path .env.local
Test-Path backend/.env.local
# Resultado esperado: True (archivos deben existir para desarrollo)
```

**Criterio de éxito:** 
- .gitignore protege .env, .env.local, .env.production, backend/.env.local
- Git history NO contiene archivos .env con secretos
- Archivos .env.local existen localmente para desarrollo

---

#### Acción 2: Documentar setup de .env en README.md principal

Agregar sección al README.md raíz:

```markdown
## 🔧 Configuración de Variables de Entorno

### Configuración local (desarrollo)

1. Copiar el archivo de ejemplo:
   ```bash
   cp .env.example .env.local
   ```

2. Editar `.env.local` con tus credenciales reales:
   - `NEXT_PUBLIC_SUPABASE_URL`: URL de tu proyecto Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Clave anónima pública
   - `SUPABASE_SERVICE_ROLE_KEY`: Clave de servicio (⚠️ NUNCA subir a Git)
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clave pública de Clerk
   - `CLERK_SECRET_KEY`: Clave secreta de Clerk (⚠️ NUNCA subir a Git)

3. Para el backend:
   ```bash
   cp backend/.env.example backend/.env.local
   ```

⚠️ **IMPORTANTE:** 
- `.env` y `.env.local` están en `.gitignore` y NUNCA deben subirse a Git
- Usa `.env.example` como referencia de estructura
- Para producción, usa variables de entorno del sistema o secretos del proveedor
```

**Criterio de éxito:** README.md documenta setup completo de .env

---

### FASE SINCRONIZACIÓN (20 minutos)

#### Acción 3: Crear baseline actualizado
```powershell
# Exportar estado actual (pre-fix)
npm audit --json | Out-File -Encoding utf8 .github/artifacts/TAREA-SEC-01-baseline-2026-04-20-corrected.json

# Calcular hash
$hash = (Get-FileHash .github/artifacts/TAREA-SEC-01-baseline-2026-04-20-corrected.json -Algorithm SHA256).Hash
Write-Output "Baseline hash: $hash" | Out-File -Append .github/artifacts/TAREA-SEC-01-baseline-2026-04-20-corrected.json
```

**Criterio de éxito:** Archivo baseline con timestamp y hash verificable

---

#### Acción 4: Sincronizar dependencias (limpieza total)
```powershell
# Respaldar package.json actual
Copy-Item package.json package.json.backup

# Limpiar instalación previa
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force

# Reinstalar con configuración limpia
npm install --legacy-peer-deps

# Validar sincronización
npm ls @clerk/nextjs next flatted happy-dom
# Verificar que versiones instaladas coincidan con package.json
```

**Criterio de éxito:** 
- node_modules coincide con package.json
- npm audit muestra estado post-instalación

---

### FASE REMEDIACIÓN (30 minutos)

#### Acción 5: Remediar flatted (V-DEP-08, V-DEP-09)

**Problema:** flatted vulnerable viene de @vitest/ui

**Solución:**
```powershell
# Opción A: Actualizar vitest/ui a versión segura
npm install --save-dev @vitest/ui@latest vitest@latest

# Opción B: Si A rompe tests, forzar override
# Editar package.json:
# "overrides": {
#   "flatted": "3.4.2"  # Cambiar de 3.2.9 a 3.4.2
# }

# Reinstalar para aplicar override
npm install --legacy-peer-deps

# Validar
npm audit --json | ConvertFrom-Json | Select-Object -ExpandProperty vulnerabilities | Where-Object { $_.PSObject.Properties.Name -contains "flatted" }
# Resultado esperado: vacío
```

**Criterio de éxito:** npm audit no muestra flatted vulnerable

---

#### Acción 6: Validar otras dependencias críticas

Verificar que no haya regresiones en:
- @clerk/nextjs (debe estar >= 6.39.2)
- next (debe estar >= 16.2.3)
- @aws-sdk/client-s3 (debe estar >= 3.975.0)

```powershell
npm ls @clerk/nextjs next @aws-sdk/client-s3 --depth=0
```

**Criterio de éxito:** Versiones instaladas >= versiones seguras

---

### FASE VALIDACIÓN (40 minutos)

#### Acción 7: Validar build
```powershell
npm run build
```

**Criterio de éxito:** 
- Compilación exitosa sin errores TypeScript
- Warnings aceptables (no bloqueantes)

**Si falla:** Resolver errores TypeScript antes de continuar

---

#### Acción 8: Validar tests
```powershell
npm test
```

**Criterio de éxito:** 
- Suite de tests pasa sin errores críticos
- Tests relacionados con auth/Clerk operativos

**Si falla:** Resolver tests rotos relacionados con upgrades de dependencias

---

#### Acción 9: Smoke test CRUD (manual)
1. Iniciar servidor: `npm run dev`
2. Validar:
   - [ ] Login con Clerk funciona
   - [ ] Navegación a páginas privadas sin error 401/403
   - [ ] CRUD de tiendas operativo (crear/listar)
   - [ ] CRUD de productos operativo (crear/listar)

**Criterio de éxito:** Sin regresiones funcionales en flujos críticos

---

### FASE EVIDENCIA (15 minutos)

#### Acción 10: Crear matriz de cierre actualizada

```powershell
# Exportar audit post-remediación
npm audit --json | Out-File -Encoding utf8 .github/artifacts/TAREA-SEC-01-audit-post-2026-04-20.json

# Crear matriz de cierre
# Ver estructura en: .github/artifacts/TAREA-SEC-01-MATRIZ-CIERRE-2026-04-20.json
```

Matriz debe incluir:
- V-DEP-01..13: Estado RESOLVED con versión instalada
- V-SEC-01: Estado RESOLVED con evidencia de eliminación de .env
- Comandos ejecutados
- Hashes de evidencia

**Criterio de éxito:** Matriz de cierre con 14/14 IDs documentadas

---

#### Acción 11: Gate final
```powershell
# Re-ejecutar npm audit
npm audit --json

# Validar protección .gitignore
Get-Content .gitignore | Select-String "\.env"

# Validar que .env NO están en Git history
git log --all --full-history -- .env .env.local backend/.env.local | Measure-Object

# Validar que archivos locales existen
Test-Path .env.local
Test-Path backend/.env.local
```

**Criterio de éxito:**
- npm audit: 0 critical, 0 high del bloque A (V-DEP-01..13)
- .gitignore: incluye .env, .env.local, .env.production, backend/.env.local
- Git history: 0 commits con archivos .env
- Archivos .env.local: existen localmente para desarrollo

---

## 📊 CHECKLIST DE CIERRE CORREGIDO

### Bloque 1: Cobertura total
- [ ] IDs asignados resueltos: 14/14
- [ ] IDs fuera de alcance: 0 tocados accidentalmente
- [ ] Archivos .env protegidos en .gitignore: 100%
- [ ] Archivos .env versionados en Git: 0
- [ ] README.md: documenta setup de .env

### Bloque 2: Meta numérica
- [ ] Critical del bloque A: 0
- [ ] High del bloque A: 0
- [ ] Reintroducciones: 0 (npm install limpio)

### Bloque 3: Verificación funcional
- [ ] Login con Clerk: operativo
- [ ] Navegación privada/pública: sin errores
- [ ] Build: exitoso sin errores críticos
- [ ] Tests: suite clave en verde

### Bloque 4: Excepciones
- [ ] Excepciones abiertas: 0

### Bloque 5: Anti-rotura CRUD
- [ ] Tiendas: sin regresión
- [ ] Productos: sin regresión
- [ ] Organizaciones: sin regresión
- [ ] Plazoletas: sin regresión
- [ ] Usuarios: sin regresión

### Bloque 6: Evidencia
- [ ] Baseline con timestamp UTC y hash
- [ ] Matriz de cierre actualizada
- [ ] Audit post-remediación exportado
- [ ] README.md actualizado

---

## 🎯 DEFINICIÓN DE HECHO CORREGIDA

La TAREA-SEC-01 solo puede declararse **PASSED** cuando:

1. ✅ npm audit --json muestra 0 vulnerabilidades critical/high del bloque A
2. ✅ npm ls muestra versiones instaladas = versiones en package.json
3. ✅ .gitignore protege .env, .env.local, .env.production, backend/.env.local
4. ✅ Git history (todas las ramas) NO contiene archivos .env con secretos
5. ✅ Archivos .env.local existen localmente y funcionan correctamente
6. ✅ README.md documenta setup de .env.local
6. ✅ npm run build compila exitosamente
7. ✅ npm test pasa sin errores críticos
8. ✅ Smoke tests CRUD sin regresiones
9. ✅ Baseline + audit post + matriz de cierre con evidencia
10. ✅ 14/14 IDs con trazabilidad commit → versión → verificación

**Responsable de aprobación:** Lead de Seguridad + Re-validación del agente

---

## 🔄 PRÓXIMOS PASOS

Una vez TAREA-SEC-01 esté realmente completa:

1. Auditar TAREA-SEC-02 para detectar discrepancias similares
2. Auditar TAREA-SEC-03 para detectar discrepancias similares
3. Actualizar skill `task-completion-validator` con validación de node_modules
4. Documentar lecciones aprendidas en memoria del agente

---

## ⏱️ TIEMPO ESTIMADO TOTAL

- Fase inmediata: 15 min
- Fase sincronización: 20 min
- Fase remediación: 30 min
- Fase validación: 40 min
- Fase evidencia: 15 min

**Total: ~2 horas** (sin contar tiempo de resolución de errores de build/tests)

---

## 🚀 EJECUCIÓN

¿Deseas que ejecute este plan de corrección ahora?

Opciones:
1. **Automático:** Ejecuto todo el plan con validación por lotes
2. **Por fases:** Ejecuto fase por fase con confirmación intermedia
3. **Manual:** Te guío con los comandos pero ejecutas tú

**Recomendación:** Opción 2 (por fases) para control total y rollback rápido si algo falla.
