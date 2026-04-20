# Reporte de pendientes - TAREA-SEC-01

Fecha: 2026-04-20
Estado general: INCOMPLETA

Este reporte explica, en lenguaje simple y con pasos practicos, que falta para cerrar la TAREA-SEC-01 al 100%.

---

## Contexto real (estado actual verificado)

Puntos ya logrados:
- La auditoria actual de dependencias no muestra alertas del bloque A.

Puntos que siguen pendientes:
- Falta evidencia inicial con hash verificable.
- Falta blindaje en package.json para evitar reingreso de versiones inseguras.
- Build no esta en verde.
- Pruebas clave no estan en verde.
- Falta evidencia de runtime (login y navegacion).
- Falta matriz final 14/14 por ID.
- Falta gate final de cierre.

---

## Forma rapida y eficiente de ejecutarlo

Orden recomendado para ahorrar tiempo:
1. Arreglar build.
2. Arreglar pruebas clave.
3. Agregar overrides/resolutions.
4. Reinstalar y volver a auditar.
5. Ejecutar smoke simple de login y navegacion.
6. Completar matriz 14/14 por ID.
7. Cerrar V-SEC-01 con verificacion ejecutada (Ruta A o Ruta B).
8. Ejecutar gate final y emitir resultado.

Por que este orden:
- Si build y pruebas fallan, cualquier validacion posterior queda en duda.
- Primero se estabiliza, despues se cierra evidencia.

---

## Actividades pendientes con pasos concretos

## Actividad 1 - Baseline y hash verificable

Que pide la tarea:
- Guardar una foto inicial de la auditoria.
- Guardar una huella (hash) para demostrar que ese archivo no fue alterado.

Que hay hoy:
- Hay archivos de auditoria.
- No esta claro ni verificado el hash del baseline inicial.

Como hacerlo:
1. Crear baseline con fecha UTC.
2. Guardar hash SHA-256 en archivo aparte.
3. Verificar que el hash coincide al recalcularlo.

Comandos sugeridos (PowerShell):
```powershell
$ts = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH-mm-ssZ")
$base = ".github/artifacts/sec-01-baseline-$ts.json"
$hash = ".github/artifacts/sec-01-baseline-$ts.sha256"
npm audit --json | Out-File -Encoding utf8 $base
(Get-FileHash $base -Algorithm SHA256).Hash | Out-File -Encoding ascii $hash
Get-FileHash $base -Algorithm SHA256
Get-Content $hash
```

Criterio de cierre:
- Existe baseline con fecha UTC.
- Existe hash verificable y coincide.

---

## Actividad 8 - Blindaje para que no vuelvan versiones inseguras

Que pide la tarea:
- Definir reglas en package.json para fijar versiones minimas seguras.

Que hay hoy:
- package.json no tiene overrides ni resolutions.

Como hacerlo:
1. Agregar overrides en package.json.
2. Borrar node_modules y reinstalar limpio.
3. Reauditar y confirmar que no reaparecen IDs del bloque A.

Comandos sugeridos (PowerShell):
```powershell
# editar package.json y agregar overrides
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm install
npm audit --json > .github/artifacts/sec-01-audit-post-overrides.json
```

Criterio de cierre:
- package.json tiene overrides/resolutions.
- Instalacion limpia no reintroduce alertas del bloque A.

---

## Actividad 9 - Validacion de runtime (login y navegacion)

Que pide la tarea:
- Probar que login y navegacion publica/privada siguen funcionando.

Que hay hoy:
- No hay evidencia clara y ordenada de estas pruebas en SEC-01.

Como hacerlo:
1. Levantar app en entorno local.
2. Validar login.
3. Validar una ruta publica.
4. Validar una ruta privada con sesion.
5. Guardar resultado en tabla OK/FALLA.

Plantilla minima de tabla:
| Prueba | Resultado | Nota |
|---|---|---|
| Login | OK/FALLA | |
| Ruta publica | OK/FALLA | |
| Ruta privada | OK/FALLA | |

Criterio de cierre:
- Sin regresiones en login/sesion/navegacion.

---

## Actividad 10 - Build en verde

Que pide la tarea:
- Build exitoso.

Que hay hoy:
- npm run build falla.

Como hacerlo:
1. Corregir el error de configuracion que bloquea el build.
2. Ejecutar build otra vez.
3. Guardar evidencia del resultado.

Comando sugerido:
```powershell
npm run build
```

Criterio de cierre:
- Build termina sin errores criticos.

---

## Actividad 11 - Pruebas clave en verde

Que pide la tarea:
- Pruebas sin regresion importante.

Que hay hoy:
- Hay pruebas fallando.

Como hacerlo:
1. Ejecutar pruebas.
2. Corregir las fallas relacionadas con los cambios de seguridad/dependencias.
3. Volver a ejecutar hasta dejar la suite clave en verde.

Comando sugerido:
```powershell
npm test
```

Criterio de cierre:
- Pruebas clave sin fallas relevantes.

---

## Actividad 12 - Matriz final por ID (14/14)

Que pide la tarea:
- Un cuadro que diga, por cada ID, que se arreglo y con que evidencia.

Que hay hoy:
- Hay evidencia suelta, pero no una matriz completa y cerrada por ID.

Como hacerlo:
1. Crear una matriz 14/14.
2. Para cada ID incluir:
   - Estado (RESUELTA/PENDIENTE)
   - Que cambio se hizo
   - Evidencia
   - Archivo tocado
   - Comando de verificacion
3. Adjuntar ese cuadro al cierre en .github/artifacts.

Plantilla minima por fila:
| ID | Estado | Cambio aplicado | Archivo tocado | Verificacion |
|---|---|---|---|---|
| V-DEP-01 | RESUELTA/PENDIENTE | | | |

Criterio de cierre:
- Matriz completa y coherente para los 14 IDs.

---

## Actividad 13 - Gate final

Que pide la tarea:
- Auditoria final sin reaparicion de IDs.
- Validaciones funcionales completas.
- Criterios de .env y gitignore cumplidos segun regla acordada.

Que hay hoy:
- Todavia faltan puntos de los apartados anteriores.

Como hacerlo:
1. Repetir auditoria final.
2. Confirmar build y pruebas.
3. Confirmar checklist de cierre.
4. Emitir estado final PASSED o FAILED.

Comandos sugeridos:
```powershell
npm audit --json > .github/artifacts/sec-01-audit-final.json
npm run build
npm test
```

Criterio de cierre:
- Todo el checklist en OK.

---

## Punto especial: V-SEC-01 (.env)

En este reporte, V-SEC-01 se valida solo con este criterio:
- Verificar que los archivos .env, .env.local, .env.production, backend/.env.local (y similares) esten cubiertos por .gitignore.
- Verificar que esos archivos no esten versionados en git ni en historial local visible.

No se pide borrar .env del entorno local en esta validacion.

Que debe verificar el agente:
1. Que .gitignore tenga reglas para .env y variantes sensibles.
2. Que git no este rastreando esos archivos.
3. Que no aparezcan en historial git local.
4. Guardar evidencia de los comandos ejecutados.

Comandos sugeridos de verificacion (PowerShell):
```powershell
Get-Content .gitignore | Select-String -Pattern '^\.env$|^\.env\.local$|^\.env\.production$|^\.env\.\*\.local$|^backend/\.env\.local$'
git ls-files | Select-String -Pattern '^\.env$|^\.env\.local$|^\.env\.production$|^backend/\.env\.local$'
git log --all --full-history -- .env .env.local .env.production backend/.env.local --oneline
```

Resultado esperado:
- .gitignore contiene las reglas de proteccion.
- git ls-files no devuelve coincidencias de .env sensibles.
- git log no muestra historial para esos archivos (si muestra, marcar pendiente).

---

## Checklist rapido de cierre

- Baseline + hash: OK
- Overrides/resolutions: OK
- Build: OK
- Pruebas clave: OK
- Runtime login/publica/privada: OK
- Matriz 14/14 por ID: OK
- V-SEC-01 verificado por Ruta A o Ruta B: OK
- Auditoria final sin reaparicion de IDs del bloque A: OK

---

## Formato final que debe entregar el agente

- Estado final: PASSED o FAILED
- Lista de pendientes: vacia
- IDs resueltas: 14/14
- Build: OK
- Pruebas clave: OK
- Runtime (login/publica/privada): OK
- Evidencias adjuntas: baseline + hash + auditoria post-overrides + auditoria final + matriz por ID
- Decision V-SEC-01: Ruta A o Ruta B (con justificacion)

---

## Nota para el agente ejecutor

No avanzar por intuicion.
Si una validacion no queda en OK, marcar FAILED y dejar la razon exacta.
El objetivo es cerrar bien, no cerrar rapido.
